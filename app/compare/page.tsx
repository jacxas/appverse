import type { Metadata } from "next";
import { db } from "@/lib/db";
import { decorateApps } from "@/lib/apps";
import { CompareSelect } from "@/components/compare-select";
import { AppLogo } from "@/components/app-logo";
import { Badge, PRICING_LABELS } from "@/components/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Comparador de aplicaciones",
  description: "App Intelligence: compara dos aplicaciones lado a lado con evidencia técnica verificada.",
};

type SearchParams = Promise<{ a?: string; b?: string }>;

type Row = { label: string; render: (v: CompareSide) => React.ReactNode };

type CompareSide = {
  name: string;
  tagline: string;
  domain: string;
  pricing: string;
  openSource: boolean;
  repoUrl: string | null;
  score: number;
  views: number;
  viewsWeek: number;
  avgRating: number | null;
  reviewCount: number;
  audit: {
    manifestDetected: boolean | null;
    serviceWorker: boolean | null;
    installable: boolean | null;
    offlineCapable: boolean | null;
    verifiedAt: Date | null;
  } | null;
  tags: string[];
  category: string;
};

function StatusCell({ v }: { v: boolean | null }) {
  if (v === null) return <span className="text-faint">Sin verificar</span>;
  return v ? <span className="text-success">Sí</span> : <span className="text-danger">No</span>;
}

function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 7 ? "success" : score >= 4 ? "warn" : "default";
  return <Badge tone={tone}>{score}/10</Badge>;
}

const ROWS: Row[] = [
  { label: "Puntuación técnica", render: (v) => <ScoreBadge score={v.score} /> },
  { label: "Categoría", render: (v) => <span className="text-muted">{v.category}</span> },
  { label: "Modelo de precios", render: (v) => <span className="text-muted">{PRICING_LABELS[v.pricing] ?? v.pricing}</span> },
  { label: "Código abierto", render: (v) => (v.openSource ? <span className="text-success">Sí</span> : <span className="text-danger">No</span>) },
  { label: "Manifest detectado", render: (v) => <StatusCell v={v.audit?.manifestDetected ?? null} /> },
  { label: "Service Worker", render: (v) => <StatusCell v={v.audit?.serviceWorker ?? null} /> },
  { label: "Instalable como PWA", render: (v) => <StatusCell v={v.audit?.installable ?? null} /> },
  { label: "Funciona offline", render: (v) => <StatusCell v={v.audit?.offlineCapable ?? null} /> },
  { label: "Última verificación", render: (v) => <span className="text-muted">{v.audit?.verifiedAt ? new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(v.audit.verifiedAt) : "Pendiente"}</span> },
  { label: "Valoración de la comunidad", render: (v) => v.reviewCount > 0 && v.avgRating !== null ? <span className="text-muted">{v.avgRating.toFixed(1)}/5 · {v.reviewCount} reseñas</span> : <span className="text-faint">Sin reseñas</span> },
  { label: "Visitas de ficha (total)", render: (v) => <span className="text-muted">{v.views}</span> },
  { label: "Visitas (semana)", render: (v) => <span className="text-muted">{v.viewsWeek}</span> },
];

export default async function ComparePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;

  const options = await db.app.findMany({
    where: { status: "published" },
    select: { slug: true, name: true, category: { select: { name: true } } },
  });

  let sides: CompareSide[] = [];
  if (sp.a && sp.b) {
    const found = await db.app.findMany({
      where: { slug: { in: [sp.a, sp.b] } },
      include: { category: { select: { name: true, slug: true } }, metric: true },
    });
    const decorated = await decorateApps(found);
    const order = [sp.a, sp.b];
    sides = decorated
      .sort((x, y) => order.indexOf(x.slug) - order.indexOf(y.slug))
      .map((d) => ({
        name: d.name, tagline: d.tagline, domain: d.domain, pricing: d.pricing,
        openSource: d.openSource, repoUrl: d.repoUrl, score: d.score,
        views: d.views, viewsWeek: d.viewsWeek,
        avgRating: d.avgRating, reviewCount: d.reviewCount,
        audit: d.audit
          ? { manifestDetected: d.audit.manifestDetected, serviceWorker: d.audit.serviceWorker, installable: d.audit.installable, offlineCapable: d.audit.offlineCapable, verifiedAt: d.audit.verifiedAt }
          : null,
        tags: d.tags, category: d.category.name,
      }));
  }

  return (
    <div className="pt-10">
      <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Comparador · App Intelligence</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Compara dos aplicaciones sobre la misma evidencia: verificación técnica, modelo de precios, comunidad y métricas reales de la plataforma.
      </p>

      <div className="mt-6">
        <CompareSelect options={options.map((o) => ({ slug: o.slug, name: o.name, category: o.category.name }))} a={sp.a} b={sp.b} />
      </div>

      {sides.length === 2 ? (
        <div className="glass mt-8 overflow-hidden rounded-2xl">
          <div className="grid grid-cols-[1fr_1fr_1fr] border-b border-line sm:grid-cols-[220px_1fr_1fr]">
            <div className="p-4 text-xs font-medium uppercase tracking-wider text-faint">Criterio</div>
            {sides.map((s) => (
              <div key={s.name} className="flex items-center gap-3 border-l border-line p-4">
                <AppLogo domain={s.domain} name={s.name} size={36} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{s.name}</p>
                  <p className="truncate text-xs text-faint">{s.tagline}</p>
                </div>
              </div>
            ))}
          </div>
          {ROWS.map((row, i) => (
            <div key={row.label} className={`grid grid-cols-[1fr_1fr_1fr] sm:grid-cols-[220px_1fr_1fr] ${i % 2 ? "bg-panel/40" : ""}`}>
              <div className="p-4 text-sm text-muted">{row.label}</div>
              {sides.map((s) => (
                <div key={s.name} className="border-l border-line p-4 text-sm">{row.render(s)}</div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="glass mt-8 rounded-2xl p-8 text-center text-sm text-muted">
          Elige dos aplicaciones para ver la comparación completa. Los datos provienen de auditorías registradas y métricas propias; los campos sin verificar se muestran como tales.
        </div>
      )}
    </div>
  );
}
