import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getDeveloperSession } from "@/lib/auth";
import { StudioAuth } from "@/components/studio-auth";
import { StudioDashboard } from "@/components/studio-dashboard";
import { LogoutButton } from "@/components/logout-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Creator Studio",
  description: "Panel para desarrolladores: gestioná tus fichas, envíos, métricas y verificación.",
};

export default async function StudioPage() {
  const session = await getDeveloperSession();

  if (!session) {
    return (
      <div className="pt-10">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Creator Studio</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          El panel para desarrolladores: publica aplicaciones, sigue visitas y reseñas, y gestiona tu verificación técnica.
          Autenticación real con contraseña cifrada (scrypt) y sesión firmada.
        </p>
        <div className="mt-8 max-w-md">
          <StudioAuth />
        </div>
      </div>
    );
  }

  const developer = await db.developer.findUnique({ where: { id: session.id } });
  if (!developer) {
    return <p className="pt-10 text-sm text-danger">La sesión ya no es válida. <Link href="/api/auth/logout" className="text-cyan">Cerrar sesión</Link></p>;
  }

  const [apps, submissions, plan] = await Promise.all([
    db.app.findMany({ where: { developerId: developer.id }, include: { metric: true, category: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
    db.submission.findMany({ where: { OR: [{ developerId: developer.id }, { developerEmail: developer.email }] }, orderBy: { submittedAt: "desc" } }),
    db.subscription.findFirst({ where: { developerId: developer.id } }),
  ]);

  const totalViews = apps.reduce((s, a) => s + (a.metric?.views ?? 0), 0);
  const weekViews = apps.reduce((s, a) => s + (a.metric?.viewsWeek ?? 0), 0);

  return (
    <div className="pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Creator Studio</h1>
          <p className="mt-1 text-sm text-muted">Hola, {developer.name} · plan <span className="text-violet">{plan?.plan ?? "free"}</span></p>
        </div>
        <div className="flex gap-2">
          <Link href="/submit" className="btn-primary px-4 py-2.5 text-sm">Publicar nueva app</Link>
          <LogoutButton />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="glass rounded-2xl p-5">
          <p className="text-xs text-faint">Aplicaciones publicadas</p>
          <p className="mt-1 font-display text-3xl font-bold">{apps.length}</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="text-xs text-faint">Visitas totales a tus fichas</p>
          <p className="mt-1 font-display text-3xl font-bold">{totalViews}</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="text-xs text-faint">Visitas esta semana</p>
          <p className="mt-1 font-display text-3xl font-bold">{weekViews}</p>
        </div>
      </div>

      <StudioDashboard
        apps={apps.map((a) => ({
          id: a.id, name: a.name, slug: a.slug, category: a.category.name,
          views: a.metric?.views ?? 0, viewsWeek: a.metric?.viewsWeek ?? 0, clicksOut: a.metric?.clicksOut ?? 0,
          tagline: a.tagline, description: a.description, repoUrl: a.repoUrl ?? "",
          tags: (() => { try { return JSON.parse(a.tags).join(", "); } catch { return ""; } })(),
        }))}
        submissions={submissions.map((s) => ({
          id: s.id, name: s.name, url: s.url, status: s.status,
          submittedAt: new Intl.DateTimeFormat("es", { dateStyle: "medium" }).format(s.submittedAt),
          reviewNotes: s.reviewNotes ?? "",
        }))}
      />
    </div>
  );
}
