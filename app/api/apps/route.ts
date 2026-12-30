import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/apps";

export const dynamic = "force-dynamic";

// API pública de datos (módulo Monetization Engine / Public API, fase 7).
// GET /api/apps?q=&category=&pricing=&oss=&sort=&page=
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = await getCatalog({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    pricing: searchParams.get("pricing") ?? undefined,
    oss: searchParams.get("oss") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    page: Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
    perPage: Math.min(50, Number.parseInt(searchParams.get("limit") ?? "24", 10) || 24),
  });

  return NextResponse.json({
    meta: { total: result.total, page: result.page, pages: result.pages, interpretation: result.parsed.mode, label: result.parsed.label ?? null, target: result.parsed.targetName ?? null },
    apps: result.apps.map((a) => ({
      slug: a.slug, name: a.name, tagline: a.tagline, url: a.url, domain: a.domain,
      category: a.category.name, pricing: a.pricing, openSource: a.openSource,
      repoUrl: a.repoUrl, tags: a.tags, views: a.views, viewsWeek: a.viewsWeek,
      avgRating: a.avgRating, reviewCount: a.reviewCount,
      verification: a.audit
        ? { manifest: a.audit.manifestDetected, serviceWorker: a.audit.serviceWorker, installable: a.audit.installable, offline: a.audit.offlineCapable, source: a.audit.source, verifiedAt: a.audit.verifiedAt }
        : null,
      score: a.score,
    })),
  });
}
