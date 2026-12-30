import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyPassword, sessionCookies, sessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    const developer = await db.developer.findUnique({ where: { email } });

    if (!developer || !verifyPassword(body.password ?? "", developer.passwordHash)) {
      return NextResponse.json({ error: "Email o contraseña incorrectos." }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true, name: developer.name });
    response.cookies.set(sessionCookies.DEV_COOKIE, sessionToken({ type: "developer", id: developer.id, email: developer.email, name: developer.name }), {
      httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 30, path: "/",
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Error al iniciar sesión." }, { status: 500 });
  }
}
