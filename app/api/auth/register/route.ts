import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, sessionCookies, sessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string; email?: string; password?: string };
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (name.length < 2) return NextResponse.json({ error: "El nombre debe tener al menos 2 caracteres." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Email inválido." }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres." }, { status: 400 });

    const existing = await db.developer.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "Ya existe una cuenta con ese email. Iniciá sesión." }, { status: 409 });

    const developer = await db.developer.create({
      data: { name, email, passwordHash: hashPassword(password) },
    });
    await db.subscription.create({ data: { developerId: developer.id, plan: "free", status: "active" } });

    const response = NextResponse.json({ ok: true, name: developer.name });
    response.cookies.set(sessionCookies.DEV_COOKIE, sessionToken({ type: "developer", id: developer.id, email: developer.email, name: developer.name }), {
      httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/",
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Error al crear la cuenta." }, { status: 500 });
  }
}
