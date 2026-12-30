import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { decorateApps } from "@/lib/apps";
import { AppCardGrid } from "@/components/app-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mis favoritos",
  description: "Tus aplicaciones guardadas en APPVERSE, vinculadas a este navegador.",
};

export default async function FavoritesPage() {
  const visitorId = (await cookies()).get("appverse_visitor")?.value;

  const favs = visitorId
    ? await db.favorite.findMany({
        where: { visitorId },
        include: { app: { include: { category: { select: { slug: true, name: true } }, metric: true } } },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const apps = await decorateApps(favs.map((f) => f.app));

  return (
    <div className="pt-10">
      <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Mis favoritos</h1>
      <p className="mt-2 text-sm text-muted">
        Tus apps guardadas se vinculan a este navegador mediante un identificador anónimo, sin cuenta ni rastreo.
      </p>

      {apps.length === 0 ? (
        <div className="glass mt-8 rounded-2xl p-10 text-center">
          <p className="text-sm text-muted">Todavía no guardaste ninguna aplicación.</p>
          <Link href="/apps" className="btn-primary mt-4 inline-block px-5 py-2.5 text-sm">Explorar el catálogo</Link>
        </div>
      ) : (
        <div className="mt-8">
          <AppCardGrid apps={apps} favorites={new Set(apps.map((a) => a.id))} />
        </div>
      )}
    </div>
  );
}
