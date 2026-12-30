"use client";

import { useEffect } from "react";

/** Registra una visita real por carga de ficha (los prefetch no disparan efectos). */
export function VisitTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      }).catch(() => {});
    }, 800);
    return () => clearTimeout(t);
  }, [slug]);
  return null;
}
