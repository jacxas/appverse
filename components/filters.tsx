"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

const PRICING_OPTIONS = [
  { value: "", label: "Todos los modelos" },
  { value: "free", label: "Gratis" },
  { value: "freemium", label: "Freemium" },
  { value: "paid", label: "De pago" },
  { value: "subscription", label: "Suscripción" },
];

const SORT_OPTIONS = [
  { value: "", label: "Relevancia" },
  { value: "views", label: "Más vistas" },
  { value: "rating", label: "Mejor valoradas" },
  { value: "newest", label: "Más recientes" },
];

export function Filters({ categories, active }: { categories: { slug: string; name: string }[]; active: { category: string; pricing: string; sort: string; oss: string; q: string } }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function update(patch: Record<string, string>) {
    const params = new URLSearchParams();
    const next = { ...active, ...patch };
    if (next.q) params.set("q", next.q);
    if (next.category) params.set("category", next.category);
    if (next.pricing) params.set("pricing", next.pricing);
    if (next.sort) params.set("sort", next.sort);
    if (next.oss === "1") params.set("oss", "1");
    params.set("page", "1");
    startTransition(() => router.push(`/apps?${params.toString()}`));
  }

  const hasFilters = !!(active.category || active.pricing || active.oss || active.q || active.sort);

  return (
    <div className={`glass flex flex-wrap items-center gap-2.5 rounded-2xl p-3 ${pending ? "opacity-70" : ""}`}>
      <select
        aria-label="Categoría"
        className="input-base px-3 py-2 text-sm"
        value={active.category}
        onChange={(e) => update({ category: e.target.value })}
      >
        <option value="">Todas las categorías</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>{c.name}</option>
        ))}
      </select>

      <select
        aria-label="Modelo de precios"
        className="input-base px-3 py-2 text-sm"
        value={active.pricing}
        onChange={(e) => update({ pricing: e.target.value })}
      >
        {PRICING_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <select
        aria-label="Ordenar por"
        className="input-base px-3 py-2 text-sm"
        value={active.sort}
        onChange={(e) => update({ sort: e.target.value })}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <button
        onClick={() => update({ oss: active.oss === "1" ? "" : "1" })}
        aria-pressed={active.oss === "1"}
        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
          active.oss === "1" ? "border-success/60 bg-success/10 text-success" : "border-line bg-panel-2/60 text-muted hover:text-text"
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 19c-4.3 1.4-5-2-7-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C5.5 2.8 4.4 3.1 4.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 3 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" /></svg>
        Open Source
      </button>

      {hasFilters && (
        <button onClick={() => startTransition(() => router.push("/apps"))} className="ml-auto text-xs text-faint hover:text-text">
          Limpiar filtros ×
        </button>
      )}
    </div>
  );
}
