import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/apps";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-dynamic";

// Feed RSS 2.0 de novedades (v0.3.3) — infraestructura de citación junto a
// sitemap.xml y robots.txt: permite que agregadores, boletines y terceros
// suscriban el catálogo como fuente especializada. Cada ítem enlaza a la
// ficha de APPVERSE (registro citable con procedencia) y declara la URL
// oficial de la aplicación. Los datos provienen de la misma capa de
// contratos que la web y la API pública (ADR-003).

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(date: Date): string {
  return date.toUTCString();
}

export async function GET() {
  const base = SITE_URL;
  const { apps } = await getCatalog({ sort: "newest", page: 1, perPage: 30 });

  const items = apps
    .map((a) => {
      const recordLink = `${base}/apps/${a.slug}`;
      const verifiedLine = a.audit
        ? `Verificación técnica: ${a.audit.source}, evidencia fechada el ${a.audit.verifiedAt.toISOString().slice(0, 10)}.`
        : "Sin auditoría automatizada publicada todavía.";
      const pricing =
        a.pricing === "free" ? "Gratuita" : a.pricing === "freemium" ? "Freemium" : "De pago";
      const description = `${a.tagline}. ${pricing}${a.openSource ? " · Código abierto" : ""}. ${verifiedLine} Ficha con procedencia en APPVERSE.`;

      return [
        "    <item>",
        `      <title>${xmlEscape(a.name)}</title>`,
        `      <link>${xmlEscape(recordLink)}</link>`,
        `      <guid isPermaLink="true">${xmlEscape(recordLink)}</guid>`,
        `      <pubDate>${rfc822(a.createdAt)}</pubDate>`,
        `      <category>${xmlEscape(a.category.name)}</category>`,
        `      <description>${xmlEscape(description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>APPVERSE — Novedades del catálogo de web apps</title>
    <link>${xmlEscape(base)}</link>
    <description>Últimas aplicaciones web, PWAs y herramientas publicadas en APPVERSE, el directorio global con datos técnicos verificados y procedencia por registro.</description>
    <language>es</language>
    <lastBuildDate>${rfc822(new Date())}</lastBuildDate>
    <atom:link href="${xmlEscape(base)}/feed.xml" rel="self" type="application/rss+xml"/>
    <generator>APPVERSE</generator>
    <docs>https://www.rssboard.org/rss-specification</docs>
${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
