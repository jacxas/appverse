// APPVERSE — Motor de ingesta y re-verificación (v0.3)
// Funcionalidad REAL: llama a la API pública de GitHub y a los sitios del catálogo.
// Sin datos inventados: todo lo que persiste sale de una respuesta HTTP real,
// y cada ejecución queda registrada en IngestionRun con evidencia ítem a ítem.
//
// Este módulo es .mjs a propósito (ADR-006): lo consumen igual la API de
// administración (Next) y el runner programado (scripts/ingest.mjs).
//
// Reglas (ADR-002 / ADR-004 / ADR-006):
// - Solo se escriben metadatos objetivos con procedencia (source + dataSyncedAt).
// - null significa "sin verificar", nunca falso.
// - Una auditoría sin evidencia (sitio inaccesible) NO borra evidencia previa.
// - Se respetan los límites de cuota (GitHub 60 req/h sin token) y los timeouts.

const GH_API = "https://api.github.com";
const GH_UA = "APPVERSE-Ingest/0.3 (directorio de web apps; sincronización de metadatos públicos)";
const AUDIT_UA = "APPVERSE-AuditBot/0.3 (auditoría técnica automatizada del directorio APPVERSE)";
const FETCH_TIMEOUT_MS = 12000;
const GH_DELAY_MS = 200;
const AUDIT_DELAY_MS = 400;
const SW_PATHS = ["/sw.js", "/service-worker.js", "/serviceworker.js", "/service_worker.js"];

/** Extrae {owner, repo} de una URL de GitHub; null si no es un repo público de github.com. */
export function parseRepo(repoUrl) {
  if (!repoUrl) return null;
  try {
    const u = new URL(repoUrl);
    if (u.hostname !== "github.com" && u.hostname !== "www.github.com") return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const repo = parts[1].replace(/\.git$/, "");
    if (!repo) return null;
    return { owner: parts[0], repo };
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url, init = {}, ms = FETCH_TIMEOUT_MS) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(ms), redirect: "follow" });
}

/** Llamada a la API de GitHub con cabeceras correctas. Devuelve {status, data, rateRemaining, networkError}. */
async function ghFetch(path, token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": GH_UA,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetchWithTimeout(`${GH_API}${path}`, { headers });
    const data = res.headers.get("content-type")?.includes("json") ? await res.json() : null;
    return { status: res.status, data, rateRemaining: Number(res.headers.get("x-ratelimit-remaining") ?? NaN) };
  } catch (err) {
    return { status: 0, data: null, rateRemaining: NaN, networkError: err?.message ?? "error de red" };
  }
}

async function startRun(db, kind, trigger) {
  return db.ingestionRun.create({ data: { kind, trigger } });
}

async function finishRun(db, runId, { total, ok, failed, skipped, details, fatalError }) {
  const status = fatalError ? "failed" : ok === 0 && failed > 0 ? "failed" : failed + skipped > 0 ? "partial" : "success";
  return db.ingestionRun.update({
    where: { id: runId },
    data: {
      status,
      total,
      okCount: ok,
      failedCount: failed,
      skippedCount: skipped,
      details: JSON.stringify(details).slice(0, 200000),
      finishedAt: new Date(),
    },
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- github_sync

/**
 * Sincroniza metadatos objetivos de repositorios públicos (stars, forks,
 * licencia, topics, última actividad) para todas las apps con repoUrl.
 * Escribe siempre dataSyncedAt/dataSyncSource: procedencia explícita.
 */
export async function runGitHubSync(db, { limit = 100, token, trigger = "admin_manual", runId } = {}) {
  const run = runId ? await db.ingestionRun.findUnique({ where: { id: runId } }) : await startRun(db, "github_sync", trigger);
  const details = [];
  let ok = 0, failed = 0, skipped = 0, quotaStop = false;

  try {
    const apps = await db.app.findMany({
      where: { repoUrl: { not: null }, status: "published" },
      select: { id: true, slug: true, name: true, repoUrl: true },
      orderBy: { slug: "asc" },
      take: limit,
    });
    // progreso incremental visible en la consola mientras la ejecución corre
    await db.ingestionRun.update({ where: { id: run.id }, data: { total: apps.length } });

    for (const app of apps) {
      const parsed = parseRepo(app.repoUrl);
      if (!parsed) {
        skipped += 1;
        details.push({ slug: app.slug, ok: false, skipped: true, error: "repoUrl no es un repositorio público de github.com" });
        continue;
      }
      if (quotaStop) {
        skipped += 1;
        details.push({ slug: app.slug, ok: false, skipped: true, error: "omitido: cuota de la API de GitHub agotada en esta ejecución" });
        continue;
      }

      const res = await ghFetch(`/repos/${parsed.owner}/${parsed.repo}`, token);
      if (res.status === 200 && res.data) {
        const d = res.data;
        await db.app.update({
          where: { id: app.id },
          data: {
            repoStars: typeof d.stargazers_count === "number" ? d.stargazers_count : null,
            repoForks: typeof d.forks_count === "number" ? d.forks_count : null,
            repoIssues: typeof d.open_issues_count === "number" ? d.open_issues_count : null,
            repoLicense: d.license?.spdx_id ?? null,
            repoTopics: Array.isArray(d.topics) ? JSON.stringify(d.topics.slice(0, 12)) : null,
            repoPushedAt: d.pushed_at ? new Date(d.pushed_at) : null,
            dataSyncedAt: new Date(),
            dataSyncSource: "github_api",
          },
        });
        ok += 1;
        details.push({
          slug: app.slug, ok: true,
          data: { stars: d.stargazers_count ?? null, license: d.license?.spdx_id ?? null, pushedAt: d.pushed_at ?? null },
        });
      } else if (res.status === 404) {
        skipped += 1;
        details.push({ slug: app.slug, ok: false, skipped: true, error: `repositorio ${parsed.owner}/${parsed.repo} no encontrado (404)` });
      } else if (res.status === 403 || res.rateRemaining === 0) {
        quotaStop = true;
        skipped += 1;
        details.push({ slug: app.slug, ok: false, skipped: true, error: "cuota de la API de GitHub agotada (403); reintenta con GITHUB_TOKEN o más tarde" });
      } else if (res.status === 0) {
        failed += 1;
        details.push({ slug: app.slug, ok: false, error: `error de red: ${res.networkError}` });
      } else {
        failed += 1;
        details.push({ slug: app.slug, ok: false, error: `HTTP ${res.status} inesperado de la API de GitHub` });
      }
      await db.ingestionRun.update({
        where: { id: run.id },
        data: { okCount: ok, failedCount: failed, skippedCount: skipped, details: JSON.stringify(details).slice(0, 200000) },
      });
      await sleep(GH_DELAY_MS);
    }

    const run3 = await finishRun(db, run.id, { total: apps.length, ok, failed, skipped, details, fatalError: null });
    return { run: run3, details };
  } catch (fatal) {
    const run3 = await finishRun(db, run.id, { total: ok + failed + skipped, ok, failed, skipped, details, fatalError: fatal?.message ?? "error fatal" });
    return { run: run3, details, fatalError: fatal?.message };
  }
}

// ----------------------------------------------------------------- http_audit

/** Detecta el <link rel="manifest"> en el HTML y valida el manifiesto real. */
async function detectManifest(html, baseUrl) {
  const linkRe = /<link\b[^>]*rel=["']?manifest["']?[^>]*>/i;
  const m = html.match(linkRe);
  const candidates = [];
  if (m) {
    const href = m[0].match(/href=["']([^"']+)["']/i)?.[1];
    if (href) {
      try { candidates.push(new URL(href, baseUrl).href); } catch { /* href inválido */ }
    }
  }
  try {
    const origin = new URL(baseUrl).origin;
    candidates.push(`${origin}/manifest.json`, `${origin}/manifest.webmanifest`);
  } catch { /* baseUrl inválido */ }

  for (const candidate of candidates.slice(0, 4)) {
    try {
      const res = await fetchWithTimeout(candidate, { headers: { "User-Agent": AUDIT_UA } });
      if (!res.ok) continue;
      const ct = res.headers.get("content-type") ?? "";
      if (ct.includes("text/html")) continue; // SPA fallback que devuelve index.html
      const json = await res.json().catch(() => null);
      if (json && typeof json === "object" && (json.name || json.short_name)) {
        return { detected: true, name: json.name ?? json.short_name, url: candidate };
      }
    } catch { /* siguiente candidato */ }
  }
  return { detected: false };
}

/** Detecta service worker: registro en el HTML o sonda HTTP de rutas habituales. */
async function detectServiceWorker(html, baseUrl) {
  if (/navigator\.serviceWorker|serviceWorker\.register/i.test(html)) {
    // intenta extraer la ruta exacta registrada
    const reg = html.match(/serviceWorker["']?\s*\.?\s*register\(\s*["'`]([^"'`]+)["'`]/i);
    if (reg?.[1]) {
      try {
        const swUrl = new URL(reg[1], baseUrl).href;
        const res = await fetchWithTimeout(swUrl, { headers: { "User-Agent": AUDIT_UA } });
        if (res.ok) return { detected: true, where: swUrl };
        return { detected: true, where: `${swUrl} (registro declarado en HTML; sonda HTTP ${res.status})` };
      } catch { /* cae a detección por HTML */ }
    }
    return { detected: true, where: "navigator.serviceWorker presente en el HTML" };
  }
  try {
    const origin = new URL(baseUrl).origin;
    for (const path of SW_PATHS) {
      try {
        const res = await fetchWithTimeout(origin + path, { headers: { "User-Agent": AUDIT_UA } });
        if (res.ok && (res.headers.get("content-type") ?? "").match(/javascript|application\/octet-stream/)) {
          return { detected: true, where: path };
        }
      } catch { /* siguiente ruta */ }
    }
  } catch { /* baseUrl inválido */ }
  return { detected: false };
}

/**
 * Auditoría HTTP automatizada de las apps publicadas: alcance real y limitado.
 * Verifica por red: accesibilidad, manifest y service worker. offlineCapable e
 * installable quedan en null (exigen runtime de navegador, sin simulación).
 *
 * `slugs` (opcional) restringe la pasada a esas apps: reintento dirigido de
 * fallos transitorios de red sin re-auditar todo el catálogo. Los resultados
 * se registran igual (historial de evidencia; la más reciente por fuente manda).
 */
export async function runHttpAudit(db, { limit = 100, trigger = "admin_manual", runId, slugs } = {}) {
  const run = runId ? await db.ingestionRun.findUnique({ where: { id: runId } }) : await startRun(db, "http_audit", trigger);
  const details = [];
  let ok = 0, failed = 0, skipped = 0;

  try {
    const apps = await db.app.findMany({
      where: slugs?.length ? { status: "published", slug: { in: slugs } } : { status: "published" },
      select: { id: true, slug: true, name: true, url: true },
      orderBy: { slug: "asc" },
      take: limit,
    });
    // progreso incremental visible en la consola mientras la ejecución corre
    await db.ingestionRun.update({ where: { id: run.id }, data: { total: apps.length } });

    for (const app of apps) {
      let finalUrl = app.url;
      let httpStatus = 0;
      let html = "";
      let reachable = false;
      let netError = null;

      try {
        const res = await fetchWithTimeout(app.url, { headers: { "User-Agent": AUDIT_UA, Accept: "text/html,application/xhtml+xml" } });
        httpStatus = res.status;
        finalUrl = res.url || app.url;
        const ct = res.headers.get("content-type") ?? "";
        if (res.ok && ct.includes("html")) {
          html = (await res.text()).slice(0, 800000);
          reachable = true;
        } else if (res.ok) {
          reachable = true; // recurso no HTML (p. ej. API o descarga): igualmente accesible
        }
      } catch (err) {
        netError = err?.name === "TimeoutError" ? "timeout de red (12 s)" : err?.message ?? "error de red";
      }

      const botBlocked = !reachable && !netError && [403, 406, 429, 503].includes(httpStatus);
      const manifest = reachable && html ? await detectManifest(html, finalUrl) : { detected: null };
      const sw = reachable && html ? await detectServiceWorker(html, finalUrl) : { detected: null };

      const notesBits = [];
      if (reachable) {
        notesBits.push(`HTTP ${httpStatus} desde ${finalUrl}`);
        notesBits.push(manifest.detected ? `manifest válido en ${manifest.url} (${manifest.name})` : "manifest no detectado por HTTP");
        notesBits.push(sw.detected ? `service worker detectado (${sw.where})` : "service worker no detectado por HTTP");
        notesBits.push("offline/instalable: sin verificar (exigen runtime de navegador)");
      } else if (botBlocked) {
        notesBits.push(`el auditor fue bloqueado por el sitio (HTTP ${httpStatus}; protección anti-bot o WAF)`);
        notesBits.push("no implica caída del servicio; sin evidencia en esta pasada, no sustituye auditorías previas");
      } else {
        notesBits.push(`sitio no accesible desde el auditor (${netError ?? `HTTP ${httpStatus}`})`);
        notesBits.push("sin evidencia: no sustituye auditorías previas");
      }

      // Regla ADR-006: si no hubo ni HTML ni acceso, los campos técnicos son null
      // (sin evidencia). Solo se registran booleanos reales cuando hubo análisis.
      await db.pwaAudit.create({
        data: {
          appId: app.id,
          manifestDetected: manifest.detected,
          serviceWorker: sw.detected,
          offlineCapable: null,
          installable: null,
          source: "automated_audit",
          evidenceUrl: finalUrl,
          notes: `Auditoría HTTP automatizada: ${notesBits.join("; ")}.`,
          verifiedAt: new Date(),
        },
      });

      if (reachable) {
        ok += 1;
        details.push({ slug: app.slug, ok: true, data: { httpStatus, manifest: manifest.detected, serviceWorker: sw.detected } });
      } else if (botBlocked) {
        skipped += 1;
        details.push({ slug: app.slug, ok: false, skipped: true, error: `bloqueado ante clientes automatizados (HTTP ${httpStatus}); requiere auditoría con navegador real (Lighthouse CI)` });
      } else {
        failed += 1;
        details.push({ slug: app.slug, ok: false, error: netError ?? `HTTP ${httpStatus}` });
      }
      await db.ingestionRun.update({
        where: { id: run.id },
        data: { okCount: ok, failedCount: failed, skippedCount: skipped, details: JSON.stringify(details).slice(0, 200000) },
      });
      await sleep(AUDIT_DELAY_MS);
    }

    const run3 = await finishRun(db, run.id, { total: apps.length, ok, failed, skipped, details, fatalError: null });
    return { run: run3, details };
  } catch (fatal) {
    const run3 = await finishRun(db, run.id, { total: ok + failed + skipped, ok, failed, skipped, details, fatalError: fatal?.message ?? "error fatal" });
    return { run: run3, details, fatalError: fatal?.message };
  }
}
