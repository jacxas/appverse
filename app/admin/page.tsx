import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { AdminGate } from "@/components/admin-gate";
import { AdminPanel } from "@/components/admin-panel";
import { IngestionPanel } from "@/components/ingestion-panel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administración",
  description: "Consola de control central de APPVERSE.",
  robots: { index: false },
};

export default async function AdminPage() {
  const admin = await isAdmin();

  if (!admin) {
    return (
      <div className="mx-auto max-w-md pt-16">
        <h1 className="font-display text-2xl font-bold">Administración</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Consola de control central: cola de publicaciones, aprobación y rechazo con notas, y estado del catálogo.
        </p>
        <div className="mt-6"><AdminGate /></div>
      </div>
    );
  }

  const [pending, decided, counts, categories, runs, reposPending, lastSynced, auditsAuto] = await Promise.all([
    db.submission.findMany({ where: { status: "pending" }, orderBy: { submittedAt: "desc" } }),
    db.submission.findMany({ where: { status: { not: "pending" } }, orderBy: { decidedAt: "desc" }, take: 15 }),
    Promise.all([
      db.app.count({ where: { status: "published" } }),
      db.review.count(),
      db.developer.count(),
      db.favorite.count(),
    ]),
    db.category.findMany({ orderBy: { order: "asc" }, select: { slug: true, name: true } }),
    db.ingestionRun.findMany({ orderBy: { startedAt: "desc" }, take: 10 }),
    db.app.count({ where: { repoUrl: { not: null }, status: "published" } }),
    db.app.findFirst({ where: { dataSyncedAt: { not: null } }, orderBy: { dataSyncedAt: "desc" }, select: { dataSyncedAt: true } }),
    db.pwaAudit.count({ where: { source: "automated_audit" } }),
  ]);

  const [appsCount, reviewsCount, developersCount, favoritesCount] = counts;

  return (
    <div className="pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Consola de administración</h1>
          <p className="mt-1 text-sm text-muted">Control central del catálogo y el pipeline de publicaciones.</p>
        </div>
        <Link href="/verification" className="btn-ghost px-4 py-2.5 text-sm">Metodología de verificación</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="glass rounded-2xl p-5"><p className="text-xs text-faint">Apps publicadas</p><p className="mt-1 font-display text-3xl font-bold">{appsCount}</p></div>
        <div className="glass rounded-2xl p-5"><p className="text-xs text-faint">Reseñas</p><p className="mt-1 font-display text-3xl font-bold">{reviewsCount}</p></div>
        <div className="glass rounded-2xl p-5"><p className="text-xs text-faint">Desarrolladores</p><p className="mt-1 font-display text-3xl font-bold">{developersCount}</p></div>
        <div className="glass rounded-2xl p-5"><p className="text-xs text-faint">Favoritos guardados</p><p className="mt-1 font-display text-3xl font-bold">{favoritesCount}</p></div>
      </div>

      <AdminPanel
        categories={categories}
        pending={pending.map((s) => ({
          id: s.id, name: s.name, url: s.url, tagline: s.tagline, description: s.description,
          categorySlug: s.categorySlug ?? "", tags: s.tags, pricing: s.pricing,
          openSource: s.openSource, repoUrl: s.repoUrl ?? "",
          by: s.developerEmail || s.developerName || "—",
          byName: s.developerName || s.developerEmail || "anónimo",
          submittedAt: new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(s.submittedAt),
        }))}
        decided={decided.map((s) => ({
          id: s.id, name: s.name, status: s.status, reviewNotes: s.reviewNotes ?? "",
          decidedAt: s.decidedAt ? new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(s.decidedAt) : "",
        }))}
      />

      <IngestionPanel
        initialRuns={runs.map((r) => ({
          id: r.id, kind: r.kind, trigger: r.trigger, status: r.status,
          total: r.total, okCount: r.okCount, failedCount: r.failedCount, skippedCount: r.skippedCount,
          startedAt: r.startedAt.toISOString(), finishedAt: r.finishedAt?.toISOString() ?? null,
          details: r.details ? JSON.parse(r.details) : null,
        }))}
        reposPending={reposPending}
        lastSyncAt={lastSynced?.dataSyncedAt?.toISOString() ?? null}
        automatedAudits={auditsAuto}
      />
    </div>
  );
}
