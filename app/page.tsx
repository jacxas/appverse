import Link from "next/link";
import { db } from "@/lib/db";
import { getCatalog, decorateApps } from "@/lib/apps";
import { SearchBar } from "@/components/search-bar";
import { AppCardGrid } from "@/components/app-card";
import { SectionHeader } from "@/components/section";
import { CategoryIcon } from "@/components/category-icon";

export const dynamic = "force-dynamic";

function BentoCard({ href, kicker, title, body, icon }: { href: string; kicker: string; title: string; body: string; icon: React.ReactNode }) {
  return (
    <Link href={href} className="glass card-hover flex flex-col rounded-2xl p-6">
      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-violet/30 bg-violet/10 text-violet">
        {icon}
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan">{kicker}</p>
      <h3 className="mt-1 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
    </Link>
  );
}

export default async function HomePage() {
  const [featured, trending, newest, categories, collections, stats] = await Promise.all([
    getCatalog({ perPage: 6 }).then((r) => r.apps.filter((a) => a.featured).slice(0, 6)),
    db.app.findMany({ where: { status: "published" }, include: { category: { select: { slug: true, name: true } }, metric: true }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.app.findMany({ where: { status: "published" }, include: { category: { select: { slug: true, name: true } }, metric: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    db.category.findMany({ orderBy: { order: "asc" } }),
    db.collection.findMany({
      take: 3,
      orderBy: { createdAt: "asc" },
      include: { items: { include: { app: { select: { slug: true, name: true, domain: true } } }, orderBy: { order: "asc" } } },
    }),
    Promise.all([db.app.count({ where: { status: "published" } }), db.category.count(), db.pwaAudit.count()]),
  ]);

  trending.sort((a, b) => (b.metric?.viewsWeek ?? 0) - (a.metric?.viewsWeek ?? 0));
  const [trendingCards, newestCards] = await Promise.all([decorateApps(trending.slice(0, 6)), decorateApps(newest)]);
  const [appCount, catCount, auditCount] = stats;

  return (
    <div className="flex flex-col gap-16">
      {/* HERO */}
      <section className="relative pt-14 sm:pt-20">
        <div className="hero-grid pointer-events-none absolute inset-x-0 -top-16 h-[420px]" aria-hidden />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-line bg-panel-2/70 px-4 py-1.5 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
            Directorio global de nueva generación · {appCount} apps · {auditCount} auditorías registradas
          </p>
          <h1 className="animate-fade-up animate-fade-up-1 mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            El universo de las <span className="grad-text">web apps</span>,<br className="hidden sm:block" /> con datos que puedes verificar
          </h1>
          <p className="animate-fade-up animate-fade-up-2 mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Descubre, compara, prueba e instala PWAs, herramientas de IA, SaaS y open source. Busca por necesidad en lenguaje natural y mira la evidencia técnica de cada app.
          </p>
          <div className="animate-fade-up animate-fade-up-3 mt-8">
            <SearchBar />
          </div>
          <div className="animate-fade-up animate-fade-up-4 mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-muted">
            <span><strong className="text-text">{appCount}</strong> aplicaciones</span>
            <span><strong className="text-text">{catCount}</strong> categorías</span>
            <span><strong className="text-text">{auditCount}</strong> con auditoría técnica</span>
            <span><Link href="/verification" className="text-cyan hover:underline">Metodología</Link></span>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section>
        <SectionHeader title="Explora por categoría" link={{ href: "/apps", label: "Ver catálogo completo" }} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/apps?category=${c.slug}`}
              className="glass card-hover flex items-center gap-3 rounded-xl px-4 py-3.5"
            >
              <span className="text-violet"><CategoryIcon name={c.icon ?? "web"} /></span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{c.name}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* DESTACADAS */}
      <section>
        <SectionHeader title="Destacadas por el equipo editorial" link={{ href: "/apps?sort=views", label: "Ver más" }} />
        <AppCardGrid apps={featured} />
      </section>

      {/* BENTO — producto */}
      <section className="grid gap-4 md:grid-cols-3">
        <BentoCard
          href="/apps?q=necesito%20editar%20im%C3%A1genes"
          kicker="AI Discovery Engine"
          title="Búsqueda por necesidad"
          body="Describe lo que quieres hacer en español o inglés: 'necesito editar imágenes', 'jugar sin conexión'. El motor interpreta la intención, no solo palabras clave."
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1M7.7 16.3l-2.1 2.1" /><circle cx="12" cy="12" r="3.2" /></svg>}
        />
        <BentoCard
          href="/compare"
          kicker="App Intelligence"
          title="Compara con evidencia"
          body="Enfrenta dos apps y mira manifest, service worker, offline, open source y puntuación técnica calculada sobre datos auditados, nunca sobre declaraciones."
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 3v18M16 3v18M3 8h5m8 0h5M3 16h5m8 0h5" /></svg>}
        />
        <BentoCard
          href="/submit"
          kicker="Creator Studio"
          title="Publica y sigue tu ficha"
          body="Registra tu app, súbmela a revisión, obtén verificación técnica y sigue visitas y reseñas desde el panel de desarrolladores."
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>}
        />
      </section>

      {/* TENDENCIAS + NUEVAS */}
      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <SectionHeader title="Tendencias de la semana" link={{ href: "/rankings", label: "Rankings completos" }} />
          <AppCardGrid apps={trendingCards} />
        </div>
        <div>
          <SectionHeader title="Recién incorporadas" link={{ href: "/apps?sort=newest", label: "Ver todas" }} />
          <AppCardGrid apps={newestCards} />
        </div>
      </section>

      {/* COLECCIONES */}
      <section>
        <SectionHeader title="Colecciones editoriales" link={{ href: "/collections", label: "Todas las colecciones" }} />
        <div className="grid gap-4 md:grid-cols-3">
          {collections.map((col) => (
            <Link key={col.id} href={`/collections/${col.slug}`} className="glass card-hover rounded-2xl p-5">
              <div className="flex items-center gap-2 text-violet"><CategoryIcon name={col.icon ?? "sparkles"} size={18} /><h3 className="font-display text-base font-semibold text-text">{col.name}</h3></div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{col.description}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {col.items.slice(0, 4).map((item) => (
                  <span key={item.id} className="rounded-full border border-line bg-panel-2/60 px-2.5 py-1 text-[11px] text-muted">{item.app.name}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA DEVELOPERS */}
      <section className="glass relative overflow-hidden rounded-3xl px-8 py-12 text-center">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[480px] -translate-x-1/2 rounded-full bg-violet/20 blur-3xl" aria-hidden />
        <h2 className="relative font-display text-2xl font-bold sm:text-3xl">
          Tu aplicación, frente a los ojos correctos
        </h2>
        <p className="relative mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
          Publica tu app con datos de procedencia, pasa la verificación técnica y aparece en el catálogo con una ficha que la comunidad puede auditar.
        </p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/submit" className="btn-primary px-6 py-3">Publicar aplicación</Link>
          <Link href="/studio" className="btn-ghost px-6 py-3 text-sm font-medium">Ir al Creator Studio</Link>
        </div>
      </section>
    </div>
  );
}
