// APPVERSE — Capa de acceso a datos del catálogo. Contratos compartidos por
// páginas y API. (ADR-003: todas las lecturas pasan por aquí para poder
// migrar de Prisma/SQLite a Postgres + Meilisearch sin tocar la UI.)
import { db } from "@/lib/db";
import type { PwaAudit, AppMetric, App, Prisma } from "@prisma/client";

export type AppCardData = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  domain: string;
  pricing: string;
  openSource: boolean;
  repoUrl: string | null;
  featured: boolean;
  createdAt: Date;
  tags: string[];
  category: { slug: string; name: string };
  views: number;
  viewsWeek: number;
  audit: PwaAudit | null;
  avgRating: number | null;
  reviewCount: number;
  score: number;
};

export function parseTags(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

type AppWithRelations = App & { category: { slug: string; name: string }; metric: AppMetric | null };

function orderFor(sort: string | undefined): Prisma.AppOrderByWithRelationInput {
  if (sort === "newest") return { createdAt: "desc" };
  if (sort === "views") return { metric: { views: "desc" } };
  return { createdAt: "desc" }; // relevancia se reordena en memoria tras decorar
}

/** Búsqueda de texto sobre nombre, tagline, descripción, tags y dominio. */
export function textWhere(term: string): Prisma.AppWhereInput | undefined {
  const t = term.trim();
  if (!t) return undefined;
  return {
    OR: [
      { name: { contains: t } },
      { tagline: { contains: t } },
      { description: { contains: t } },
      { domain: { contains: t } },
      { tags: { contains: t } },
    ],
  };
}

export async function decorateApps(apps: AppWithRelations[]): Promise<AppCardData[]> {
  const ids = apps.map((a) => a.id);
  const [ratings, audits] = await Promise.all([
    db.review.groupBy({ by: ["appId"], where: { appId: { in: ids } }, _avg: { rating: true }, _count: { appId: true } }),
    db.pwaAudit.findMany({ where: { appId: { in: ids } }, orderBy: { verifiedAt: "desc" } }),
  ]);
  const ratingByApp = new Map(ratings.map((r) => [r.appId, { avg: r._avg.rating ?? null, count: r._count.appId }]));
  const auditByApp = new Map<string, PwaAudit>();
  for (const a of audits) if (!auditByApp.has(a.appId)) auditByApp.set(a.appId, a);

  const { computeScore, scoreEvidence } = await import("@/lib/score");
  return apps.map((a) => {
    const r = ratingByApp.get(a.id);
    const audit = auditByApp.get(a.id) ?? null;
    const avgRating = r && r.count > 0 ? Number(r.avg ?? 0) : null;
    // ADR-006: la evidencia del score se combina por campo entre todas las
    // auditorías (peso por fuente); `audit` sigue siendo la más reciente para mostrar.
    const evidence = scoreEvidence(audits.filter((x) => x.appId === a.id));
    const { score } = computeScore({
      manifestDetected: evidence.manifestDetected,
      serviceWorker: evidence.serviceWorker,
      installable: evidence.installable,
      offlineCapable: evidence.offlineCapable,
      openSource: a.openSource,
      avgRating,
      reviewCount: r?.count ?? 0,
      verifiedAt: evidence.basis?.verifiedAt ?? null,
      source: evidence.basis?.source ?? null,
    });
    return {
      id: a.id, slug: a.slug, name: a.name, tagline: a.tagline, description: a.description,
      url: a.url, domain: a.domain,
      pricing: a.pricing, openSource: a.openSource, repoUrl: a.repoUrl, featured: a.featured,
      createdAt: a.createdAt, tags: parseTags(a.tags), category: a.category,
      views: a.metric?.views ?? 0, viewsWeek: a.metric?.viewsWeek ?? 0,
      audit, avgRating, reviewCount: r?.count ?? 0, score,
    };
  });
}

export type CatalogParams = {
  q?: string;
  category?: string;
  pricing?: string;
  oss?: string;
  sort?: string;
  page?: number;
  perPage?: number;
};

export type CatalogResult = {
  apps: AppCardData[];
  total: number;
  page: number;
  perPage: number;
  pages: number;
  parsed: ReturnType<typeof import("@/lib/search").parseQuery>;
};

export async function getCatalog(params: CatalogParams): Promise<CatalogResult> {
  const { parseQuery } = await import("@/lib/search");
  const parsed = parseQuery(params.q ?? "");
  const perPage = params.perPage ?? 24;
  const page = Math.max(1, params.page ?? 1);

  const base: Prisma.AppWhereInput = { status: "published" };
  if (params.category) base.category = { slug: params.category };
  if (params.pricing) base.pricing = params.pricing;
  if (params.oss === "1") base.openSource = true;

  let matchedApps: AppWithRelations[] = [];
  let total = 0;

  if (parsed.mode === "alternatives" && parsed.targetName) {
    const target = await db.app.findFirst({
      where: {
        status: "published",
        OR: [
          { name: { contains: parsed.targetName } },
          { domain: { contains: parsed.targetName.replace(/\..+$/, "") } },
        ],
      },
    });
    if (target) {
      const targetTags = parseTags(target.tags);
      const whereAlt: Prisma.AppWhereInput = {
        status: "published",
        id: { not: target.id },
        OR: [{ categoryId: target.categoryId }, ...(targetTags.length ? [{ tags: { contains: targetTags[0] } }] : [])],
      };
      [matchedApps, total] = await Promise.all([
        db.app.findMany({ where: whereAlt, include: { category: { select: { slug: true, name: true } }, metric: true } }),
        db.app.count({ where: whereAlt }),
      ]);
      matchedApps.sort((a, b) => (b.metric?.views ?? 0) - (a.metric?.views ?? 0));
    }
  } else {
    const isIntent = parsed.mode === "intent";
    const textFilter = isIntent ? undefined : textWhere(parsed.term);
    const whereAll: Prisma.AppWhereInput = textFilter ? { AND: [base, textFilter] } : base;
    [matchedApps, total] = await Promise.all([
      db.app.findMany({
        where: whereAll,
        include: { category: { select: { slug: true, name: true } }, metric: true },
        orderBy: orderFor(isIntent ? undefined : params.sort),
        take: 400,
      }),
      db.app.count({ where: whereAll }),
    ]);

    if (isIntent && parsed.intentTags) {
      const wanted = parsed.intentTags;
      const wantedCats = parsed.intentCategories ?? [];
      const withOverlap = matchedApps.filter(
        (a) => parseTags(a.tags).some((t) => wanted.includes(t)) || wantedCats.includes(a.category.slug),
      );
      if (withOverlap.length > 0) {
        matchedApps = withOverlap;
        total = withOverlap.length;
      }
      // si ningún tag coincide, se mantiene el catálogo completo priorizado (resultados útiles igualmente)
      matchedApps.sort((a, b) => {
        const sa = parseTags(a.tags).some((t) => wanted.includes(t)) ? 1 : 0;
        const sb = parseTags(b.tags).some((t) => wanted.includes(t)) ? 1 : 0;
        if (sa !== sb) return sb - sa;
        if (wantedCats.length) {
          const ca = wantedCats.includes(a.category.slug) ? 1 : 0;
          const cb = wantedCats.includes(b.category.slug) ? 1 : 0;
          if (ca !== cb) return cb - ca;
        }
        return (b.metric?.views ?? 0) - (a.metric?.views ?? 0);
      });
    }
    if (!params.sort && parsed.mode === "text") {
      const t = parsed.term.toLowerCase();
      matchedApps.sort((a, b) => {
        const na = a.name.toLowerCase() === t ? 3 : a.name.toLowerCase().startsWith(t) ? 2 : a.name.toLowerCase().includes(t) ? 1 : 0;
        const nb = b.name.toLowerCase() === t ? 3 : b.name.toLowerCase().startsWith(t) ? 2 : b.name.toLowerCase().includes(t) ? 1 : 0;
        if (na !== nb) return nb - na;
        return (b.metric?.views ?? 0) - (a.metric?.views ?? 0);
      });
    }
  }

  if (params.sort === "rating" && matchedApps.length > 0) {
    const decoratedAll = await decorateApps(matchedApps);
    decoratedAll.sort((a, b) => (b.avgRating ?? -1) - (a.avgRating ?? -1));
    const start = (page - 1) * perPage;
    return finish(decoratedAll.slice(start, start + perPage), total, page, perPage, parsed);
  }

  const start = (page - 1) * perPage;
  const decorated = await decorateApps(matchedApps.slice(start, start + perPage));
  return finish(decorated, total, page, perPage, parsed);
}

function finish(apps: AppCardData[], total: number, page: number, perPage: number, parsed: CatalogResult["parsed"]): CatalogResult {
  return { apps, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)), parsed };
}

export async function getAppBySlug(slug: string) {
  return db.app.findUnique({
    where: { slug },
    include: {
      category: true,
      metric: true,
      developer: { select: { name: true, bio: true, website: true } },
      versions: { orderBy: { releasedAt: "desc" } },
    },
  });
}

export async function getSimilarApps(appId: string, categoryId: string, tagsRaw: string, limit = 3): Promise<AppCardData[]> {
  const tags = parseTags(tagsRaw);
  const candidates = await db.app.findMany({
    where: {
      status: "published",
      id: { not: appId },
      OR: [{ categoryId }, ...(tags.length ? [{ tags: { contains: tags[0] } }] : [])],
    },
    include: { category: { select: { slug: true, name: true } }, metric: true },
    take: 14,
  });
  const scored = candidates
    .map((c) => ({ c, overlap: parseTags(c.tags).filter((t) => tags.includes(t)).length }))
    .sort((a, b) => (b.overlap - a.overlap) || ((b.c.metric?.views ?? 0) - (a.c.metric?.views ?? 0)));
  return decorateApps(scored.slice(0, limit).map((s) => s.c));
}

export async function incrementView(appId: string) {
  const metric = await db.appMetric.findUnique({ where: { appId } });
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  if (!metric) {
    await db.appMetric.create({ data: { appId, views: 1, viewsWeek: 1, clicksOut: 0, weekStart: monday } });
    return;
  }
  const resetWeek = !metric.weekStart || metric.weekStart.getTime() < monday.getTime();
  await db.appMetric.update({
    where: { appId },
    data: { views: { increment: 1 }, viewsWeek: resetWeek ? 1 : { increment: 1 }, weekStart: monday, updatedAt: now },
  });
}

export async function registerClickOut(appId: string) {
  const metric = await db.appMetric.findUnique({ where: { appId } });
  if (!metric) {
    await db.appMetric.create({ data: { appId, views: 0, viewsWeek: 0, clicksOut: 1 } });
    return;
  }
  await db.appMetric.update({ where: { appId }, data: { clicksOut: { increment: 1 } } });
}
