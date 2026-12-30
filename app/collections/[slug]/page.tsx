import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { decorateApps } from "@/lib/apps";
import { AppCardGrid } from "@/components/app-card";
import { CategoryIcon } from "@/components/category-icon";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const col = await db.collection.findUnique({ where: { slug } });
  if (!col) return { title: "Colección no encontrada" };
  return { title: col.name, description: col.description };
}

export default async function CollectionDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const col = await db.collection.findUnique({
    where: { slug },
    include: { items: { include: { app: { include: { category: { select: { slug: true, name: true } }, metric: true } } }, orderBy: { order: "asc" } } },
  });
  if (!col) notFound();

  const apps = await decorateApps(col.items.map((i) => i.app));

  return (
    <div className="pt-10">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-violet/30 bg-violet/10 text-violet">
          <CategoryIcon name={col.icon ?? "sparkles"} size={24} />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{col.name}</h1>
          <p className="mt-1 text-sm text-muted">{col.description}</p>
        </div>
      </div>

      <p className="mt-4 rounded-xl border border-line-soft bg-panel/60 px-4 py-3 text-xs text-faint">
        Colección editorial de APPVERSE · {apps.length} aplicaciones · Curación manual con fecha de inclusión · Sin posiciones vendidas
      </p>

      <div className="mt-8">
        <AppCardGrid apps={apps} showScore />
      </div>

      <div className="mt-10 space-y-4">
        <h2 className="font-display text-lg font-semibold">Notas de curación</h2>
        <ul className="glass divide-y divide-line-soft rounded-2xl">
          {col.items.map((i) => (
            <li key={i.id} className="flex items-baseline gap-4 p-4 text-sm">
              <span className="font-medium text-text">{i.app.name}</span>
              <span className="text-muted">{i.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
