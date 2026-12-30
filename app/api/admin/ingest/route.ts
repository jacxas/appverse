// APPVERSE — API de ingesta (v0.3, solo administración).
// POST /api/admin/ingest  { kind: "github_sync" | "http_audit", limit?, slugs? }
//   slugs (solo http_audit): reintento dirigido a esas apps, sin re-auditar todo.
//   → arranca la ejecución en segundo plano y devuelve de inmediato; el progreso
//     se consulta con GET ?id=<runId>. El motor real vive en lib/ingest-core.mjs
//     (el mismo que usa el runner programado), sin duplicación de lógica.
// GET  /api/admin/ingest        → últimas 10 ejecuciones + estado del catálogo
// GET  /api/admin/ingest?id=…   → una ejecución con su detalle ítem a ítem
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { runGitHubSync, runHttpAudit } from "@/lib/ingest-core.mjs";

export const dynamic = "force-dynamic";

const KINDS = ["github_sync", "http_audit"];

type RunLike = {
  id: string; kind: string; trigger: string; status: string;
  total: number; okCount: number; failedCount: number; skippedCount: number;
  details: string | null; startedAt: Date; finishedAt: Date | null;
};

function serializeRun(run: RunLike) {
  let details: unknown = null;
  try {
    details = run.details ? JSON.parse(run.details) : null;
  } catch {
    details = { error: "detalle corrupto" };
  }
  return {
    id: run.id, kind: run.kind, trigger: run.trigger, status: run.status,
    total: run.total, okCount: run.okCount, failedCount: run.failedCount, skippedCount: run.skippedCount,
    startedAt: run.startedAt, finishedAt: run.finishedAt, details,
  };
}

export async function GET(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const run = await db.ingestionRun.findUnique({ where: { id } });
    if (!run) return NextResponse.json({ error: "Ejecución no encontrada." }, { status: 404 });
    return NextResponse.json({ run: serializeRun(run) });
  }
  const [runs, reposPending, lastSynced, auditsAuto] = await Promise.all([
    db.ingestionRun.findMany({ orderBy: { startedAt: "desc" }, take: 10 }),
    db.app.count({ where: { repoUrl: { not: null }, status: "published" } }),
    db.app.findFirst({ where: { dataSyncedAt: { not: null } }, orderBy: { dataSyncedAt: "desc" }, select: { dataSyncedAt: true } }),
    db.pwaAudit.count({ where: { source: "automated_audit" } }),
  ]);
  return NextResponse.json({
    runs: runs.map(serializeRun),
    reposPending,
    lastSyncAt: lastSynced?.dataSyncedAt ?? null,
    automatedAudits: auditsAuto,
  });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { kind?: string; limit?: number; slugs?: string[] };
  if (!body.kind || !KINDS.includes(body.kind)) {
    return NextResponse.json({ error: "kind inválido: usa github_sync o http_audit." }, { status: 400 });
  }
  const running = await db.ingestionRun.findFirst({ where: { status: "running" } });
  if (running) {
    return NextResponse.json({ error: "Ya hay una ejecución en curso.", runId: running.id }, { status: 409 });
  }
  const limit = Math.min(200, Math.max(1, Number(body.limit ?? 100)));
  const slugs = Array.isArray(body.slugs) ? body.slugs.map((s) => String(s).trim()).filter(Boolean).slice(0, 50) : undefined;
  // El registro se crea aquí (sin carrera) y el motor lo reutiliza vía runId.
  const run = await db.ingestionRun.create({ data: { kind: body.kind, trigger: "admin_manual" } });

  // Ejecución en segundo plano: el servidor de Next mantiene el proceso vivo;
  // el cliente hace polling del IngestionRun hasta finishedAt.
  void (body.kind === "github_sync"
    ? runGitHubSync(db, { runId: run.id, limit, trigger: "admin_manual", token: process.env.GITHUB_TOKEN || undefined })
    : runHttpAudit(db, { runId: run.id, limit, trigger: "admin_manual", slugs })
  ).catch(() => {});
  return NextResponse.json({ ok: true, runId: run.id });
}
