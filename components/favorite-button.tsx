"use client";

import { useState, useTransition } from "react";

export function FavoriteButton({ slug, initial, compact = false }: { slug: string; initial: boolean; compact?: boolean }) {
  const [fav, setFav] = useState(initial);
  const [pending, startTransition] = useTransition();

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      try {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug }),
        });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { favorite: boolean };
        setFav(data.favorite);
      } catch {
        // estado de error real: la UI mantiene el valor anterior
      }
    });
  }

  return (
    <button
      onClick={toggle}
      disabled={pending}
      aria-pressed={fav}
      aria-label={fav ? "Quitar de favoritos" : "Añadir a favoritos"}
      title={fav ? "Quitar de favoritos" : "Añadir a favoritos"}
      className={`inline-flex items-center justify-center rounded-lg border transition-colors ${
        compact ? "h-8 w-8" : "h-9 px-3 gap-1.5 text-xs"
      } ${fav ? "border-violet/60 bg-violet/15 text-violet" : "border-line bg-panel-2/60 text-muted hover:text-text"}`}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M12 21s-7.5-4.7-9.6-9A5.6 5.6 0 0 1 12 6.4 5.6 5.6 0 0 1 21.6 12c-2.1 4.3-9.6 9-9.6 9z" />
      </svg>
      {!compact && (fav ? "En favoritos" : "Favorito")}
    </button>
  );
}
