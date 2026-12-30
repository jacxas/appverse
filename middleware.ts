import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Asigna un identificador anónimo al visitante para favoritos (sin cuentas).
export function middleware(request: NextRequest) {
  const existing = request.cookies.get("appverse_visitor")?.value;
  if (existing) return NextResponse.next();
  const response = NextResponse.next();
  response.cookies.set("appverse_visitor", crypto.randomUUID(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
