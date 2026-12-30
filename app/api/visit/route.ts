import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { incrementView, registerClickOut } from "@/lib/apps";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { slug?: string; click?: boolean };
    if (!body.slug) return NextResponse.json({ error: "Falta slug." }, { status: 400 });
    const app = await db.app.findUnique({ where: { slug: body.slug }, select: { id: true } });
    if (!app) return NextResponse.json({ error: "Aplicación no encontrada." }, { status: 404 });

    if (body.click) await registerClickOut(app.id);
    else await incrementView(app.id);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Error al registrar la métrica." }, { status: 500 });
  }
}
