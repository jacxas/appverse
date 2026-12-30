import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getDeveloperSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Actualización de ficha por su propietario (Creator Studio).
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getDeveloperSession();
    if (!session) return NextResponse.json({ error: "Requiere sesión de desarrollador." }, { status: 401 });

    const app = await db.app.findUnique({ where: { id } });
    if (!app) return NextResponse.json({ error: "Aplicación no encontrada." }, { status: 404 });
    if (app.developerId !== session.id) return NextResponse.json({ error: "Solo el propietario puede editar esta ficha." }, { status: 403 });

    const body = (await request.json()) as { tagline?: string; description?: string; tags?: string; repoUrl?: string };
    const data: Record<string, unknown> = { updatedAt: new Date() };

    if (body.tagline !== undefined) {
      if (body.tagline.trim().length < 10) return NextResponse.json({ error: "La frase descriptiva debe tener al menos 10 caracteres." }, { status: 400 });
      data.tagline = body.tagline.trim();
    }
    if (body.description !== undefined) {
      if (body.description.trim().length < 60) return NextResponse.json({ error: "La descripción debe tener al menos 60 caracteres." }, { status: 400 });
      data.description = body.description.trim();
    }
    if (body.tags !== undefined) {
      const tags = body.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
      data.tags = JSON.stringify(tags);
    }
    if (body.repoUrl !== undefined) {
      if (body.repoUrl.trim() && !/^https?:\/\/.+\..+/.test(body.repoUrl.trim())) return NextResponse.json({ error: "URL de repositorio inválida." }, { status: 400 });
      data.repoUrl = body.repoUrl.trim() || null;
    }

    await db.app.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Error al actualizar la ficha." }, { status: 500 });
  }
}
