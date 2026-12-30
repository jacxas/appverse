import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "app";
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Requiere sesión de administración." }, { status: 403 });

  try {
    const { id } = await params;
    const body = (await request.json()) as { action?: "approve" | "reject"; notes?: string };
    const submission = await db.submission.findUnique({ where: { id } });
    if (!submission) return NextResponse.json({ error: "Envío no encontrado." }, { status: 404 });
    if (submission.status !== "pending") return NextResponse.json({ error: "Este envío ya fue procesado." }, { status: 409 });

    if (body.action === "reject") {
      await db.submission.update({
        where: { id },
        data: { status: "rejected", reviewNotes: body.notes?.trim() || "No cumple los criterios de calidad o verificación.", decidedAt: new Date() },
      });
      return NextResponse.json({ ok: true, status: "rejected" });
    }

    if (body.action === "approve") {
      // slug único
      let slug = slugify(submission.name);
      let n = 1;
      while (await db.app.findUnique({ where: { slug } })) slug = `${slugify(submission.name)}-${++n}`;

      const category = submission.categorySlug
        ? await db.category.findUnique({ where: { slug: submission.categorySlug } })
        : await db.category.findUnique({ where: { slug: "web-apps" } });

      const app = await db.app.create({
        data: {
          slug,
          name: submission.name,
          tagline: submission.tagline,
          description: submission.description,
          url: submission.url,
          domain: new URL(submission.url).host.replace(/^www\./, ""),
          categoryId: category!.id,
          developerId: submission.developerId,
          pricing: submission.pricing,
          openSource: submission.openSource,
          repoUrl: submission.repoUrl,
          tags: submission.tags,
          source: "submission",
        },
      });

      await db.appMetric.create({ data: { appId: app.id, views: 0, viewsWeek: 0, clicksOut: 0 } });
      await db.submission.update({
        where: { id },
        data: { status: "approved", reviewNotes: body.notes?.trim() || null, decidedAt: new Date() },
      });
      return NextResponse.json({ ok: true, status: "approved", slug: app.slug });
    }

    return NextResponse.json({ error: "Acción no reconocida." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Error al procesar la decisión." }, { status: 500 });
  }
}
