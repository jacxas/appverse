import { NextResponse } from "next/server";
import { ADMIN_PASSWORD, isAdmin, sessionCookies, sessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    if (body.password !== ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Contraseña de administración incorrecta." }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.set(sessionCookies.ADMIN_COOKIE, sessionToken({ type: "admin" }), {
      httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 12, path: "/",
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Error de autenticación." }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(sessionCookies.ADMIN_COOKIE);
  return response;
}
