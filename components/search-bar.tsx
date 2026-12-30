"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const EXAMPLES = [
  "alternativas a Notion",
  "necesito editar imágenes",
  "aplicaciones con IA",
  "juegos para jugar offline",
  "herramientas open source",
];

export function SearchBar({ size = "lg", initialQuery = "" }: { size?: "lg" | "md"; initialQuery?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [focused, setFocused] = useState(false);

  function go(term: string) {
    const t = term.trim();
    router.push(t ? `/apps?q=${encodeURIComponent(t)}` : "/apps");
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className={`glass flex items-center gap-2 rounded-2xl transition-shadow ${size === "lg" ? "p-2.5 pl-5" : "p-1.5 pl-4"} ${
          focused ? "shadow-[0_0_0_3px_rgba(139,92,246,0.22)]" : ""
        }`}
      >
        <svg width={size === "lg" ? 22 : 18} height={size === "lg" ? 22 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-faint">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={size === "lg" ? "Busca por nombre, necesidad o alternativa: 'alternativas a Notion', 'editar imágenes'…" : "Buscar apps…"}
          className="min-w-0 flex-1 bg-transparent text-text outline-none placeholder:text-faint"
          aria-label="Buscar aplicaciones"
        />
        <button type="submit" className={`btn-primary shrink-0 ${size === "lg" ? "px-6 py-3" : "px-4 py-2 text-sm"}`}>
          Descubrir
        </button>
      </form>

      {size === "lg" && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-faint">Prueba:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => go(ex)}
              className="rounded-full border border-line bg-panel-2/60 px-3 py-1.5 text-xs text-muted transition-colors hover:border-violet/50 hover:text-text"
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
