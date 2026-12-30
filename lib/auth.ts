// APPVERSE — Autenticación mínima y real (sin dependencias externas).
// - Contraseñas: scrypt con salt aleatorio (node:crypto).
// - Sesiones: token firmado con HMAC-SHA256 en cookie httpOnly.
// - Admin: sesión separada con ADMIN_PASSWORD (cambiar en producción).
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const SECRET = process.env.APPVERSE_SECRET || "appverse-dev-secret-change-me";
const DEV_COOKIE = "appverse_session";
const ADMIN_COOKIE = "appverse_admin";

export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "appverse-admin";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

type SessionPayload = { type: "developer"; id: string; email: string; name: string } | { type: "admin" };

function sign(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${mac}`;
}

function verify(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
  } catch {
    return null;
  }
}

export async function getDeveloperSession(): Promise<{ id: string; email: string; name: string } | null> {
  const store = await cookies();
  const session = verify(store.get(DEV_COOKIE)?.value);
  return session && session.type === "developer" ? { id: session.id, email: session.email, name: session.name } : null;
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const session = verify(store.get(ADMIN_COOKIE)?.value);
  return session?.type === "admin";
}

export const sessionCookies = { DEV_COOKIE, ADMIN_COOKIE };
export const sessionToken = sign;
