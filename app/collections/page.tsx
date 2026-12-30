import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { SectionHeader } from "@/components/section";
import { CategoryIcon } from "@/components/category-icon";

export const metadata: Metadata = {
  title: "Colecciones editoriales",
  description: "Listas curadas por el equipo de APPVERSE: offline-first, editores en el navegador, IA para trabajar y más.",
};

export default async function CollectionsPage() {
  const collections = await db.collection.findMany({
    include: { items: { include: { app: { select: { slug: true, name: true, domain: true } } }, orderBy: { order: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="pt-10">
      <SectionHeader
        title="Colecciones editoriales"
        subtitle="Listas curadas con criterio: cada app fue revisada manualmente antes de entrar."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {collections.map((col) => (
          <Link key={col.id} href={`/collections/${col.slug}`} className="glass card-hover rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-violet">
              <CategoryIcon name={col.icon ?? "sparkles"} size={22} />
              <h2 className="font-display text-lg font-semibold text-text">{col.name}</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{col.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {col.items.map((item) => (
                <span key={item.id} className="rounded-full border border-line bg-panel-2/60 px-2.5 py-1 text-xs text-muted">{item.app.name}</span>
              ))}
            </div>
            <p className="mt-4 text-xs text-faint">{col.items.length} aplicaciones · Colección editorial</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
