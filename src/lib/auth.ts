import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { COOKIE_NAME, signSession, verifySession, type SessionPayload } from "@/lib/jwt";

/** Options du cookie de session (HttpOnly, 7 jours). */
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

/** Signe un JWT et pose le cookie HttpOnly. */
export async function createSessionCookie(payload: SessionPayload) {
  const token = await signSession(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, sessionCookieOptions);
}

/** Supprime le cookie de session. */
export async function clearSessionCookie() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { ...sessionCookieOptions, maxAge: 0 });
}

/** Récupère le payload JWT depuis le cookie (léger, sans DB). */
export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

/** Récupère l'utilisateur complet depuis la base (pour les pages serveur). */
export async function getCurrentUser() {
  const payload = await getSessionPayload();
  if (!payload) return null;
  const user = await db.user.findUnique({ where: { id: payload.sub } });
  return user;
}
