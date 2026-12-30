import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { getAppBySlug, getSimilarApps, parseTags, incrementView } from "@/lib/apps";
import { computeScore, scoreEvidence } from "@/lib/score";
import { AppLogo } from "@/components/app-logo";
import { Badge, PRICING_LABELS } from "@/components/badge";
import { Stars } from "@/components/stars";
import { FavoriteButton } from "@/components/favorite-button";
import { VerificationPanel } from "@/components/verification-panel";
import { ReviewForm } from "@/components/review-form";
import { VisitTracker } from "@/components/visit-tracker";
import { ClickTracker } from "@/components/click-tracker";
import { AppCardGrid } from "@/components/app-card";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const app = await getAppBySlug(slug);
  if (!app) return { title: "Aplicación no encontrada" };
  return {
    title: `${app.name} — ${app.tagline}`,
    description: app.description.slice(0, 155),
    openGraph: { title: `${app.name} · APPVERSE`, description: app.tagline },
  };
}

const dateFormatter = new Intl.DateTimeFormat("es", { dateStyle: "medium" });
const nFormatter = new Intl.NumberFormat("es");

export default async function AppDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const app = await getAppBySlug(slug);
  if (!app || app.status !== "published") notFound();

  const [reviews, similar, visitorCookie] = await Promise.all([
    db.review.findMany({ where: { appId: app.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    getSimilarApps(app.id, app.categoryId, app.tags),
    cookies().then((c) => c.get("appverse_visitor")?.value),
  ]);

  // favorito real según cookie del visitante
  const visitorId = visitorCookie;
  const isFavorite = visitorId
    ? !!(await db.favorite.findUnique({ where: { appId_visitorId: { appId: app.id, visitorId } } }))
    : false;

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;
  const auditHistory = await db.pwaAudit.findMany({ where: { appId: app.id }, orderBy: { verifiedAt: "desc" } });
  const audit = auditHistory[0] ?? null;
  // ADR-006: la evidencia se combina por campo entre auditorías con peso por
  // fuente; así un negativo de la sonda HTTP no invalida un positivo más fuerte.
  const evidence = scoreEvidence(auditHistory);
  const { score, breakdown } = computeScore({
    manifestDetected: evidence.manifestDetected,
    serviceWorker: evidence.serviceWorker,
    installable: evidence.installable,
    offlineCapable: evidence.offlineCapable,
    openSource: app.openSource,
    avgRating,
    reviewCount: reviews.length,
    verifiedAt: evidence.basis?.verifiedAt ?? null,
    source: evidence.basis?.source ?? null,
  });

  incrementView(app.id).catch(() => {});
  const tags = parseTags(app.tags);

  return (
    <div className="pt-8">
      <VisitTracker slug={app.slug} />

      <nav className="mb-6 flex items-center gap-1.5 text-xs text-faint" aria-label="Ruta">
        <Link href="/" className="hover:text-text">Inicio</Link>
        <span>/</span>
        <Link href="/apps" className="hover:text-text">Catálogo</Link>
        <span>/</span>
        <Link href={`/apps?category=${app.category.slug}`} className="hover:text-text">{app.category.name}</Link>
        <span>/</span>
        <span className="text-muted">{app.name}</span>
      </nav>

      {/* CABECERA */}
      <header className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <AppLogo domain={app.domain} name={app.name} size={64} />
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{app.name}</h1>
              <p className="mt-1 text-muted">{app.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="violet">{app.category.name}</Badge>
                <Badge tone="cyan">{PRICING_LABELS[app.pricing] ?? app.pricing}</Badge>
                {app.openSource && <Badge tone="success">Open Source</Badge>}
                {app.featured && <Badge>Destacada</Badge>}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <FavoriteButton slug={app.slug} initial={isFavorite} />
            <ClickTracker slug={app.slug} url={app.url} className="btn-primary inline-flex px-6 py-2.5 text-sm">
              Abrir aplicación ↗
            </ClickTracker>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line-soft pt-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-faint">Visitas</p>
            <p className="font-display text-lg font-semibold">{nFormatter.format(app.metric?.views ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-faint">Visitas semana</p>
            <p className="font-display text-lg font-semibold">{nFormatter.format(app.metric?.viewsWeek ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-faint">Aperturas reales</p>
            <p className="font-display text-lg font-semibold">{nFormatter.format(app.metric?.clicksOut ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-faint">Valoración</p>
            <p className="flex items-center gap-2 font-display text-lg font-semibold">
              {avgRating !== null ? (
                <>
                  {avgRating.toFixed(1)}
                  <Stars value={avgRating} size={13} />
                </>
              ) : (
                <span className="text-sm font-normal text-faint">Sin reseñas aún</span>
              )}
            </p>
          </div>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* COLUMNA PRINCIPAL */}
        <div className="flex flex-col gap-8">
          <section>
            <h2 className="mb-3 font-display text-lg font-semibold">Qué es {app.name}</h2>
            <p className="leading-relaxed text-muted">{app.description}</p>
            {tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <Link key={t} href={`/apps?q=${encodeURIComponent(t)}`} className="rounded-full border border-line bg-panel-2/60 px-3 py-1 text-xs text-muted transition-colors hover:border-violet/50 hover:text-text">
                    #{t}
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* ADR-006: el panel sigue la base de evidencia (mayor peso epistémico),
              no la auditoría más reciente por fecha. */}
          <VerificationPanel audit={evidence.basis ?? audit} />

          {auditHistory.length > 1 && (
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold">Historial de auditorías ({auditHistory.length})</h2>
              <ul className="glass divide-y divide-line-soft rounded-2xl">
                {auditHistory.map((h) => {
                  const label = h.source === "automated_audit" ? "Auditoría automatizada (HTTP)" : h.source === "manual_research" ? "Investigación manual" : "Declarado por el propietario";
                  const dots = [
                    { v: h.manifestDetected, t: "manifest" },
                    { v: h.serviceWorker, t: "service worker" },
                    { v: h.installable, t: "instalable" },
                    { v: h.offlineCapable, t: "offline" },
                  ];
                  return (
                    <li key={h.id} className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-medium">{label}</span>
                        <span className="text-xs text-faint">{dateFormatter.format(h.verifiedAt)}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-muted">
                        {dots.map((d, i) => (
                          <span key={d.t}>
                            {i > 0 && " · "}
                            <span className={d.v === true ? "text-success" : d.v === false ? "text-danger" : "text-faint"}>
                              {d.t}: {d.v === true ? "sí" : d.v === false ? "no" : "sin verificar"}
                            </span>
                          </span>
                        ))}
                      </p>
                      {h.notes && <p className="mt-1.5 text-xs leading-relaxed text-faint">{h.notes}</p>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section>
            <h2 className="mb-3 font-display text-lg font-semibold">Puntuación técnica · App Intelligence</h2>
            <div className="glass rounded-2xl p-6">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold grad-text">{score}</span>
                <span className="text-lg text-faint">/ 10</span>
                <span className="ml-3 text-xs text-muted">calculada sobre evidencia registrada, nunca sobre declaraciones</span>
              </div>
              <ul className="mt-5 space-y-2.5">
                {breakdown.map((b) => (
                  <li key={b.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted">{b.label}</span>
                      <span className={b.points > 0 ? "text-success" : "text-faint"}>{b.points}/{b.max}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-panel-2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${b.max ? (b.points / b.max) * 100 : 0}%`, background: "linear-gradient(90deg, #8b5cf6, #4f7cff, #22d3ee)" }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-faint">{b.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* RESEÑAS */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Reseñas de la comunidad ({reviews.length})</h2>
              {avgRating !== null && (
                <span className="flex items-center gap-2 text-sm text-muted">
                  <Stars value={avgRating} /> {avgRating.toFixed(1)}
                </span>
              )}
            </div>
            <ReviewForm slug={app.slug} />
            <div className="mt-5 space-y-4">
              {reviews.length === 0 ? (
                <p className="rounded-xl border border-line-soft bg-panel/50 p-4 text-sm text-faint">
                  Aún no hay reseñas verificadas de esta aplicación. Sé la primera persona en aportar una opinión concreta y útil.
                </p>
              ) : (
                reviews.map((r) => (
                  <article key={r.id} className="glass rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{r.authorName}</span>
                      <span className="flex items-center gap-2 text-xs text-faint">
                        <Stars value={r.rating} size={12} />
                        {dateFormatter.format(r.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{r.body}</p>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="flex flex-col gap-6">
          <div className="glass rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-faint">Datos de la ficha</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Sitio oficial</dt><dd className="truncate text-right"><a href={app.url} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">{app.domain}</a></dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Modelo</dt><dd>{PRICING_LABELS[app.pricing] ?? app.pricing}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Código abierto</dt><dd>{app.openSource ? "Sí" : "No"}</dd></div>
              {app.repoUrl && (
                <div className="flex justify-between gap-3"><dt className="text-muted">Repositorio</dt><dd><a href={app.repoUrl} target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">GitHub ↗</a></dd></div>
              )}
              {app.dataSyncedAt && (
                <>
                  <div className="flex justify-between gap-3"><dt className="text-muted">Estrellas GitHub</dt><dd className="font-display font-semibold">{nFormatter.format(app.repoStars ?? 0)}</dd></div>
                  {app.repoLicense && (
                    <div className="flex justify-between gap-3"><dt className="text-muted">Licencia</dt><dd className="font-mono text-xs">{app.repoLicense === "NOASSERTION" ? "no afirmada por GitHub" : app.repoLicense}</dd></div>
                  )}
                  {app.repoPushedAt && (
                    <div className="flex justify-between gap-3"><dt className="text-muted">Última actividad</dt><dd>{dateFormatter.format(app.repoPushedAt)}</dd></div>
                  )}
                </>
              )}
              <div className="flex justify-between gap-3"><dt className="text-muted">Procedencia</dt><dd className="text-right text-xs text-muted">{app.source === "submission" ? "Publicada por desarrollador" : "Catálogo editorial APPVERSE"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Incorporada</dt><dd>{dateFormatter.format(app.createdAt)}</dd></div>
              {app.dataSyncedAt && (
                <p className="pt-1 text-[11px] leading-relaxed text-faint">
                  Métricas de repositorio vía GitHub API · sincronizadas el {dateFormatter.format(app.dataSyncedAt)}.
                </p>
              )}
            </dl>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-faint">Publicada por</h3>
            {app.developer ? (
              <div>
                <p className="text-sm font-medium">{app.developer.name}</p>
                {app.developer.bio && <p className="mt-1 text-xs text-muted">{app.developer.bio}</p>}
                {app.developer.website && (
                  <a href={app.developer.website} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs text-cyan hover:underline">{app.developer.website}</a>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted">
                Catalogada por el equipo editorial de APPVERSE.
                <Link href="/submit" className="mt-2 block text-cyan hover:underline">¿Eres el propietario? Reclama la ficha →</Link>
              </p>
            )}
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-faint">Espacio patrocinado</h3>
            <p className="text-sm leading-relaxed text-muted">Este espacio está disponible para promociones relevantes a esta categoría.</p>
            <Link href="/studio" className="mt-2 block text-xs text-cyan hover:underline">Ver planes para desarrolladores →</Link>
          </div>
        </aside>
      </div>

      {/* SIMILARES */}
      <section className="mt-12">
        <h2 className="mb-5 font-display text-xl font-bold">Aplicaciones similares</h2>
        <AppCardGrid apps={similar} />
      </section>

      {/* HISTORIAL DE VERSIONES */}
      <section className="mt-12">
        <h2 className="mb-3 font-display text-xl font-bold">Historial de versiones</h2>
        {app.versions.length === 0 ? (
          <p className="glass rounded-2xl p-5 text-sm text-faint">
            El propietario todavía no publicó entradas de versiones para esta ficha.
          </p>
        ) : (
          <ul className="glass divide-y divide-line-soft rounded-2xl">
            {app.versions.map((v) => (
              <li key={v.id} className="flex items-baseline gap-4 p-4">
                <span className="font-mono text-sm text-violet">v{v.version}</span>
                <span className="text-sm text-muted">{v.changelog}</span>
                <span className="ml-auto shrink-0 text-xs text-faint">{dateFormatter.format(v.releasedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
