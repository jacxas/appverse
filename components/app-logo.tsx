"use client";

import { useState } from "react";

const PALETTE = [
  ["#8b5cf6", "#4f7cff"],
  ["#4f7cff", "#22d3ee"],
  ["#a78bfa", "#f472b6"],
  ["#22d3ee", "#34d399"],
  ["#f59e0b", "#ef4444"],
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Logo real del dominio vía favicon; fallback a monograma con gradiente. */
export function AppLogo({ domain, name, size = 44 }: { domain: string; name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const [c1, c2] = PALETTE[hash(name) % PALETTE.length];
  const letter = name.replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "?";

  if (failed) {
    return (
      <span
        aria-hidden
        className="inline-flex shrink-0 items-center justify-center rounded-xl font-display font-bold text-white"
        style={{ width: size, height: size, background: `linear-gradient(135deg, ${c1}, ${c2})`, fontSize: size * 0.42 }}
      >
        {letter}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
      alt={`Logo de ${name}`}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="shrink-0 rounded-xl border border-line bg-panel-2 object-contain p-1"
      style={{ width: size, height: size }}
    />
  );
}
