import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCatalog } from "@/lib/apps";
import { SearchBar } from "@/components/search-bar";
import { Filters } from "@/components/filters";
import { AppCardGrid } from "@/components/app-card";
import { Pagination } from "@/components/pagination";
import { SectionHeader } from "@/components/section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explorar catálogo",
  description: "Catálogo global de web apps, PWAs, IA, SaaS y open source con filtros combinables y búsqueda por necesidad.",
};

type SearchParams = Promise<{ q?: string; category?: string; pricing?: string; oss?: string; sort?: string; page?: string }>;

export default async function AppsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const active = {
    q: sp.q ?? "",
    category: sp.category ?? "",
    pricing: sp.pricing ?? "",
    sort: sp.sort ?? "",
    oss: sp.oss ?? "",
  };
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;

  const [catalog, categories, favorites] = await Promise.all([
    getCatalog({ q: active.q, category: active.category, pricing: active.pricing, sort: active.sort, oss: active.oss, page }),
    db.category.findMany({ orderBy: { order: "asc" }, select: { slug: true, name: true } }),
    db.favorite.findMany({ select: { appId: true } }),
  ]);

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (active.q) params.set("q", active.q);
    if (active.category) params.set("category", active.category);
    if (active.pricing) params.set("pricing", active.pricing);
    if (active.sort) params.set("sort", active.sort);
    if (active.oss) params.set("oss", active.oss);
    params.set("page", String(p));
    return `/apps?${params.toString()}`;
  };

  const favSet = new Set(favorites.map((f) => f.appId));
  const { parsed } = catalog;

  let banner: { title: string; body: string } | null = null;
  if (parsed.mode === "alternatives" && catalog.total > 0) {
    banner = {
      title: `Alternativas a ${parsed.targetName}`,
      body: `Aplicaciones de la misma categoría o con usos equivalentes a ${parsed.targetName}. Pulsa en una ficha para ver su verificación técnica.`,
    };
  } else if (parsed.mode === "intent") {
    banner = {
      title: `Apps para ${parsed.label}`,
      body: `Resultado del AI Discovery Engine: interpretamos tu necesidad "${parsed.raw}" y priorizamos aplicaciones cuyas etiquetas responden a ella.`,
    };
  }

  return (
    <div className="flex flex-col gap-6 pt-10">
      <SectionHeader
        title="Explorar el catálogo"
        subtitle={`${catalog.total} ${catalog.total === 1 ? "aplicación encontrada" : "aplicaciones encontradas"}${active.q ? ` para "${active.q}"` : ""}`}
      />
      <SearchBar size="md" initialQuery={active.q} />
      <Filters categories={categories} active={active} />

      {banner && (
        <div className="rounded-2xl border border-cyan/30 bg-cyan/5 p-4">
          <p className="font-medium text-cyan">{banner.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{banner.body}</p>
        </div>
      )}

      {catalog.apps.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <h2 className="font-display text-lg font-semibold">Sin resultados para esta búsqueda</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Prueba con una necesidad en lugar de un nombre ("editar imágenes"), revisa los filtros activos o explora por categoría.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
            <Link href="/apps?q=necesito%20editar%20im%C3%A1genes" className="btn-ghost px-4 py-2">Apps para editar imágenes</Link>
            <Link href="/apps?q=alternativas%20a%20Notion" className="btn-ghost px-4 py-2">Alternativas a Notion</Link>
            <Link href="/apps" className="btn-primary px-4 py-2">Ver todo el catálogo</Link>
          </div>
        </div>
      ) : (
        <>
          <AppCardGrid apps={catalog.apps} favorites={favSet} />
          <Pagination page={catalog.page} pages={catalog.pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
