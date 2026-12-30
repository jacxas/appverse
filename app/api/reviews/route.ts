import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { slug?: string; authorName?: string; rating?: number; body?: string };
    if (!body.slug || !body.authorName || !body.rating || !body.body) {
      return NextResponse.json({ error: "Faltan campos obligatorios." }, { status: 400 });
    }
    const rating = Math.round(Number(body.rating));
    if (rating < 1 || rating > 5) return NextResponse.json({ error: "La puntuación debe estar entre 1 y 5." }, { status: 400 });
    if (body.authorName.trim().length < 2) return NextResponse.json({ error: "Nombre demasiado corto." }, { status: 400 });
    if (body.body.trim().length < 20) return NextResponse.json({ error: "La reseña debe tener al menos 20 caracteres." }, { status: 400 });

    const app = await db.app.findUnique({ where: { slug: body.slug }, select: { id: true } });
    if (!app) return NextResponse.json({ error: "Aplicación no encontrada." }, { status: 404 });

    const review = await db.review.create({
      data: {
        appId: app.id,
        authorName: body.authorName.trim().slice(0, 60),
        rating,
        body: body.body.trim().slice(0, 2000),
      },
    });

    return NextResponse.json({ ok: true, id: review.id });
  } catch {
    return NextResponse.json({ error: "Error al publicar la reseña." }, { status: 500 });
  }
}
