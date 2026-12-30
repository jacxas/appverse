import Link from "next/link";
import type { AppCardData } from "@/lib/apps";
import { AppLogo } from "@/components/app-logo";
import { Badge, PRICING_LABELS } from "@/components/badge";
import { Stars } from "@/components/stars";
import { FavoriteButton } from "@/components/favorite-button";

function compactNumber(n: number): string {
  return new Intl.NumberFormat("es", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function AppCard({ app, favorite = false, showScore = false }: { app: AppCardData; favorite?: boolean; showScore?: boolean }) {
  const installable = app.audit?.installable === true;
  return (
    <article className="glass card-hover group relative flex flex-col rounded-2xl p-5">
      <div className="flex items-start gap-3.5">
        <AppLogo domain={app.domain} name={app.name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-base font-semibold">
              <Link href={`/apps/${app.slug}`} className="hover:text-violet">{app.name}</Link>
            </h3>
            {app.featured && <Badge tone="violet">Destacada</Badge>}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted">{app.tagline}</p>
        </div>
        <FavoriteButton slug={app.slug} initial={favorite} compact />
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{app.description}</p>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        <Badge>{app.category.name}</Badge>
        <Badge tone="cyan">{PRICING_LABELS[app.pricing] ?? app.pricing}</Badge>
        {app.openSource && <Badge tone="success">Open Source</Badge>}
        {installable && <Badge tone="violet">Instalable</Badge>}
        {app.audit?.offlineCapable === true && <Badge tone="cyan">Offline</Badge>}
        {showScore && <Badge tone={app.score >= 7 ? "success" : app.score >= 4 ? "warn" : "default"}>Score {app.score}/10</Badge>}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line-soft pt-3 text-xs text-faint">
        <span className="inline-flex items-center gap-2">
          {app.reviewCount > 0 && app.avgRating !== null ? (
            <>
              <Stars value={app.avgRating} size={12} />
              <span>{app.avgRating.toFixed(1)}</span>
              <span className="text-faint">({app.reviewCount})</span>
            </>
          ) : (
            <span>Sin reseñas aún</span>
          )}
        </span>
        <span>{compactNumber(app.views)} visitas</span>
      </div>
    </article>
  );
}

export function AppCardGrid({ apps, favorites = new Set<string>(), showScore = false }: { apps: AppCardData[]; favorites?: Set<string>; showScore?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {apps.map((app) => (
        <AppCard key={app.id} app={app} favorite={favorites.has(app.id)} showScore={showScore} />
      ))}
    </div>
  );
}
