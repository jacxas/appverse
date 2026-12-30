"use client";

// APPVERSE — Consola de ingesta (v0.3): ejecuta el pipeline REAL de
// sincronización GitHub y auditoría HTTP, con progreso en vivo y evidencia
// ítem a ítem. Sin simulaciones: los estados vienen de IngestionRun.
import { useCallback, useEffect, useRef, useState } from "react";

type RunDetail = { slug: string; ok: boolean; skipped?: boolean; error?: string; data?: { stars?: number | null; license?: string | null; pushedAt?: string | null; httpStatus?: number; manifest?: boolean | null; serviceWorker?: boolean | null } };
type Run = {
  id: string; kind: string; trigger: string; status: string;
  total: number; okCount: number; failedCount: number; skippedCount: number;
  startedAt: string; finishedAt: string | null; details: RunDetail[] | null;
};

const KIND_LABELS: Record<string, string> = { github_sync: "Sincronización GitHub", http_audit: "Auditoría HTTP" };
const STATUS_STYLES: Record<string, string> = {
  success: "border-success/40 bg-success/10 text-success",
  partial: "border-warn/40 bg-warn/10 text-warn",
  failed: "border-danger/40 bg-danger/10 text-danger",
  running: "border-cyan/40 bg-cyan/10 text-cyan",
};
const STATUS_LABELS: Record<string, string> = { success: "Completada", partial: "Parcial", failed: "Fallida", running: "En curso…" };

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

export function IngestionPanel({ initialRuns, reposPending, lastSyncAt, automatedAudits }: {
  initialRuns: Run[];
  reposPending: number;
  lastSyncAt: string | null;
  automatedAudits: number;
}) {
  const [runs, setRuns] = useState<Run[]>(initialRuns);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState<"github_sync" | "http_audit" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const poll = useCallback((id: string) => {
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/ingest?id=${id}`);
        if (!res.ok) throw new Error("consulta fallida");
        const data = (await res.json()) as { run: Run };
        setRuns((prev) => [data.run, ...prev.filter((r) => r.id !== id)]);
        if (data.run.status === "running") poll(id);
        else setActiveId(null);
      } catch {
        setActiveId(null);
      }
    }, 1500);
  }, []);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function launch(kind: "github_sync" | "http_audit") {
    setBusy(kind);
    setError(null);
    try {
      const res = await fetch("/api/admin/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo iniciar la ejecución.");
      setActiveId(data.runId);
      setRuns((prev) => [
        { id: data.runId, kind, trigger: "admin_manual", status: "running", total: 0, okCount: 0, failedCount: 0, skippedCount: 0, startedAt: new Date().toISOString(), finishedAt: null, details: null },
        ...prev,
      ]);
      if (data.runId) poll(data.runId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setBusy(null);
    }
  }

  const active = runs.find((r) => r.id === activeId) ?? null;
  const lastFinished = runs.find((r) => r.status !== "running") ?? null;

  return (
    <section className="mt-12">
      <h2 className="font-display text-lg font-semibold">Ingesta y re-verificación</h2>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
        Pipeline real contra fuentes externas: sincronización de metadatos de repositorios públicos vía GitHub API
        (cuota sin token: 60 req/h; se respeta y se detiene a tiempo) y auditoría HTTP automatizada de manifest y
        service worker con identificación transparente del auditor. Cada ejecución queda registrada con evidencia.
        {reposPending > 0 && <> Repos con sincronización pendiente de fuente: <strong className="text-text">{reposPending}</strong>.</>}
        {lastSyncAt && <> Última sincronización: <strong className="text-text">{fmtDate(lastSyncAt)}</strong>.</>}
        {" "}Auditorías automatizadas registradas: <strong className="text-text">{automatedAudits}</strong>.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => launch("github_sync")} disabled={busy !== null || activeId !== null} className="btn-primary px-4 py-2 text-sm disabled:opacity-60">
          {busy === "github_sync" ? "Iniciando…" : "Sincronizar GitHub ahora"}
        </button>
        <button onClick={() => launch("http_audit")} disabled={busy !== null || activeId !== null} className="btn-ghost border-line px-4 py-2 text-sm disabled:opacity-60">
          {busy === "http_audit" ? "Iniciando…" : "Auditar sitios (HTTP)"}
        </button>
      </div>
      {error && <p className="mt-3 rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
      {active && active.status === "running" && (
        <p className="mt-3 rounded-xl border border-cyan/40 bg-cyan/10 px-3.5 py-2.5 text-sm text-cyan">
          Ejecutando {KIND_LABELS[active.kind]}… procesados hasta ahora: {active.details?.length ?? 0}. El progreso se actualiza automáticamente.
        </p>
      )}

      {/* Detalle de la última ejecución terminada */}
      {lastFinished?.details && (
        <div className="glass mt-6 overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft p-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium">{KIND_LABELS[lastFinished.kind]}</span>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] ${STATUS_STYLES[lastFinished.status] ?? ""}`}>{STATUS_LABELS[lastFinished.status] ?? lastFinished.status}</span>
              <span className="text-xs text-faint">{fmtDate(lastFinished.startedAt)} · trigger: {lastFinished.trigger}</span>
            </div>
            <p className="text-xs text-muted">
              {lastFinished.okCount} ok · {lastFinished.failedCount} fallidos · {lastFinished.skippedCount} omitidos de {lastFinished.total}
            </p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-faint">
                  <th className="px-4 py-2 font-medium">App</th>
                  <th className="px-4 py-2 font-medium">Resultado</th>
                  <th className="px-4 py-2 font-medium">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {(lastFinished.details ?? []).map((d) => (
                  <tr key={d.slug}>
                    <td className="px-4 py-2.5 font-medium">{d.slug}</td>
                    <td className="px-4 py-2.5">
                      <span className={d.ok ? "text-success" : d.skipped ? "text-warn" : "text-danger"}>
                        {d.ok ? "✓ ok" : d.skipped ? "· omitido" : "✗ error"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted">
                      {d.ok
                        ? lastFinished.kind === "github_sync"
                          ? `${(d.data?.stars ?? 0).toLocaleString("es")} ⭐ · licencia ${d.data?.license ?? "—"}`
                          : `HTTP ${d.data?.httpStatus ?? "—"} · manifest ${d.data?.manifest === true ? "✓" : d.data?.manifest === false ? "✗" : "?"} · SW ${d.data?.serviceWorker === true ? "✓" : d.data?.serviceWorker === false ? "✗" : "?"}`
                        : d.error}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Historial */}
      {runs.length > 0 && (
        <ul className="glass mt-4 divide-y divide-line-soft rounded-2xl">
          {runs.slice(0, 6).map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-sm">
              <span className="font-medium">{KIND_LABELS[r.kind] ?? r.kind}</span>
              <span className="flex items-center gap-3 text-xs">
                <span className={`rounded-full border px-2.5 py-0.5 ${STATUS_STYLES[r.status] ?? ""}`}>{STATUS_LABELS[r.status] ?? r.status}</span>
                <span className="text-faint">{r.okCount}/{r.total} ok</span>
                <span className="text-faint">{fmtDate(r.startedAt)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
