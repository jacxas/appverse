// URL canónica base del sitio (v0.3.2).
// Única fuente de verdad para sitemap.ts, robots.ts y cualquier enlace absoluto.
//
// Orden de resolución:
//   1. SITE_URL  — la define el despliegue (start.sh / entorno de producción).
//   2. NEXT_PUBLIC_SITE_URL — alternativa si se prefiere exponer al cliente.
//   3. Fallback: el despliegue público actual de APPVERSE en ZCode Sites.
//
// Cuando se registre el dominio propio (p. ej. https://appverse.app) basta
// exportar SITE_URL en el arranque; no hay que tocar código.
function resolveSiteUrl(): string {
  const raw = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://appverse-qsbj.zai-ai.site";
  return raw.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();
