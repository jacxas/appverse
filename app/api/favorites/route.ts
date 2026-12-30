import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { slug?: string };
    if (!body.slug) return NextResponse.json({ error: "Falta el identificador de la app." }, { status: 400 });

    const app = await db.app.findUnique({ where: { slug: body.slug } });
    if (!app) return NextResponse.json({ error: "Aplicación no encontrada." }, { status: 404 });

    const store = await cookies();
    let visitorId = store.get("appverse_visitor")?.value;
    const setCookie = (id: string) =>
      store.set("appverse_visitor", id, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/" });

    if (!visitorId) {
      visitorId = crypto.randomUUID();
      setCookie(visitorId);
    }

    const existing = await db.favorite.findUnique({ where: { appId_visitorId: { appId: app.id, visitorId } } });
    if (existing) {
      await db.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ favorite: false });
    }
    await db.favorite.create({ data: { appId: app.id, visitorId } });
    return NextResponse.json({ favorite: true });
  } catch {
    return NextResponse.json({ error: "Error al procesar favoritos." }, { status: 500 });
  }
}

export async function GET() {
  const visitorId = (await cookies()).get("appverse_visitor")?.value;
  if (!visitorId) return NextResponse.json({ favorites: [] });
  const favs = await db.favorite.findMany({ where: { visitorId }, select: { appId: true } });
  return NextResponse.json({ favorites: favs.map((f) => f.appId) });
}
