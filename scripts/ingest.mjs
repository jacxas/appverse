#!/usr/bin/env node
// APPVERSE — Runner de ingesta para cron/CI/uso manual (v0.3).
// El mismo motor que la consola de administración, ejecutable sin navegador.
//
// Uso:
//   node scripts/ingest.mjs --kind=github_sync [--limit=100] [--trigger=scheduled]
//   node scripts/ingest.mjs --kind=http_audit  [--limit=100]  [--trigger=scheduled]
//                             [--slugs=a,b,c]   (reintento dirigido)
//
// Entorno: GITHUB_TOKEN opcional (sube la cuota de 60 req/h a 5000 req/h).
// Requiere ejecutarse desde el directorio del proyecto (prisma/dev.db).
import { PrismaClient } from "@prisma/client";
import { runGitHubSync, runHttpAudit } from "../lib/ingest-core.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v = "true"] = a.replace(/^--/, "").split("=");
    return [k, v];
  }),
);

const kind = args.kind ?? "github_sync";
const limit = Number(args.limit ?? 100);
const trigger = args.trigger ?? "script";
const slugs = typeof args.slugs === "string" && args.slugs.trim()
  ? args.slugs.split(",").map((s) => s.trim()).filter(Boolean)
  : undefined;

if (!["github_sync", "http_audit"].includes(kind)) {
  console.error(`kind inválido: "${kind}". Usa github_sync o http_audit.`);
  process.exit(2);
}

const db = new PrismaClient();

try {
  const t0 = Date.now();
  const result = kind === "github_sync"
    ? await runGitHubSync(db, { limit, trigger, token: process.env.GITHUB_TOKEN || undefined })
    : await runHttpAudit(db, { limit, trigger, slugs });

  const { run } = result;
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`[${kind}] estado=${run.status} total=${run.total} ok=${run.okCount} fallidos=${run.failedCount} omitidos=${run.skippedCount} (${secs}s)`);
  for (const d of result.details ?? []) {
    if (!d.ok) console.log(`  ✗ ${d.slug}: ${d.error}`);
  }
  if (result.fatalError) {
    console.error(`error fatal: ${result.fatalError}`);
    process.exitCode = 1;
  }
} finally {
  await db.$disconnect();
}
