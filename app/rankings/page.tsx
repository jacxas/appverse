import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { decorateApps } from "@/lib/apps";
import { AppCardGrid } from "@/components/app-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rankings y tendencias",
  description: "Rankings semanales, apps emergentes y líderes por categoría según métricas reales de la plataforma.",
};

type SearchParams = Promise<{ view?: string }>;

function Medal({ n }: { n: number }) {
  const colors = ["#fbbf24", "#c0c8d8", "#d09a6a"];
  return (
    <span
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold"
      style={{ background: `${colors[n - 1] ?? "#26263c"}22`, color: colors[n - 1] ?? "#9a99b6" }}
    >
      {n}
    </span>
  );
}

export default async function RankingsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const view = sp.view === "emerging" || sp.view === "categories" ? sp.view : "weekly";

  const all = await db.app.findMany({
    where: { status: "published" },
    include: { category: { select: { slug: true, name: true } }, metric: true },
  });
  const decorated = await decorateApps(all);

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);

  const weekly = [...decorated].sort((a, b) => b.viewsWeek - a.viewsWeek).slice(0, 10);
  const emerging = decorated
    .filter((a) => a.createdAt > cutoff || a.viewsWeek > Math.max(20, a.views * 0.3))
    .sort((a, b) => b.viewsWeek / Math.max(1, b.views) - a.viewsWeek / Math.max(1, a.views))
    .slice(0, 6);
  const categories = await db.category.findMany({ orderBy: { order: "asc" } });
  const leaders = categories
    .map((c) => ({
      category: c,
      top: [...decorated].filter((a) => a.category.slug === c.slug).sort((a, b) => b.score - a.score || b.views - a.views)[0],
    }))
    .filter((x) => x.top);

  const list = view === "emerging" ? emerging : weekly;

  return (
    <div className="pt-10">
      <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Rankings y tendencias</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Los rankings se calculan sobre métricas reales registradas por la plataforma: vistas de fichas, aperturas hacia el sitio
        oficial y puntuación técnica auditada. Ningún puesto se puede comprar.
      </p>

      <div className="mt-6 flex gap-2">
        <Link href="/rankings" className={`rounded-xl px-4 py-2 text-sm ${view === "weekly" ? "btn-primary" : "btn-ghost"}`}>Tendencias semanales</Link>
        <Link href="/rankings?view=emerging" className={`rounded-xl px-4 py-2 text-sm ${view === "emerging" ? "btn-primary" : "btn-ghost"}`}>Apps emergentes</Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="mb-4 font-display text-lg font-semibold">
            {view === "emerging" ? "Ganando tracción · últimos 30 días" : "Top 10 · por visitas de la semana"}
          </h2>
          <ol className="glass divide-y divide-line-soft overflow-hidden rounded-2xl">
            {list.map((a, i) => (
              <li key={a.id} className="flex items-center gap-4 p-4">
                <Medal n={i + 1} />
                <div className="min-w-0 flex-1">
                  <Link href={`/apps/${a.slug}`} className="truncate text-sm font-semibold hover:text-violet">{a.name}</Link>
                  <p className="truncate text-xs text-muted">{a.tagline}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold">{a.viewsWeek}</p>
                  <p className="text-[11px] text-faint">visitas semana</p>
                </div>
              </li>
            ))}
            {list.length === 0 && (
              <li className="p-6 text-sm text-faint">Aún no hay datos suficientes para este ranking. Se construye con el tráfico real.</li>
            )}
          </ol>
        </section>

        <aside className="glass h-fit rounded-2xl p-5">
          <h2 className="mb-4 font-display text-base font-semibold">Líderes por puntuación técnica</h2>
          <ul className="space-y-3">
            {leaders.map(({ category, top }) => (
              <li key={category.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wide text-faint">{category.name}</p>
                  <Link href={`/apps/${top.slug}`} className="block truncate text-sm font-medium hover:text-violet">{top.name}</Link>
                </div>
                <span className="shrink-0 rounded-lg border border-violet/40 bg-violet/10 px-2 py-1 text-xs font-semibold text-violet">{top.score}/10</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="mb-5 font-display text-xl font-bold">Fichas del top con verificación técnica</h2>
        <AppCardGrid apps={weekly.slice(0, 6)} showScore />
      </section>
    </div>
  );
}
