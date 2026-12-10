import crypto from "crypto";
import { cookies, headers } from "next/headers";

const SESSION_COOKIE = "webgiverse_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
export const REMEMBER_ME_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

export type SessionPayload = {
  userId: string;
  email: string;
  role: string;
  name: string;
  exp: number;
};

/* Secret HMAC : AUTH_SECRET du .env en priorité. S'il est absent, on génère un
   secret aléatoire éphémère pour que l'espace client reste fonctionnel sans
   configuration (les sessions sont alors invalidées à chaque redémarrage).
   Aucun secret par défaut n'est committé dans le code. */
let ephemeralSecret: string | null = null;

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (!ephemeralSecret) {
    ephemeralSecret = crypto.randomBytes(32).toString("base64");
    console.warn(
      "AUTH_SECRET absent de .env — secret de session éphémère généré. " +
        "Copiez .env.example vers .env et définissez AUTH_SECRET pour des sessions persistantes."
    );
  }
  return ephemeralSecret;
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufferA, bufferB);
}

export function createSessionToken(
  payload: Omit<SessionPayload, "exp">,
  maxAgeSeconds: number = SESSION_MAX_AGE_SECONDS
): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
  };
  const data = base64url(JSON.stringify(fullPayload));
  return `${data}.${sign(data)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) {
    return null;
  }
  const separatorIndex = token.lastIndexOf(".");
  if (separatorIndex <= 0) {
    return null;
  }
  const data = token.slice(0, separatorIndex);
  const signature = token.slice(separatorIndex + 1);
  if (!constantTimeEquals(signature, sign(data))) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(
  payload: Omit<SessionPayload, "exp">,
  maxAgeSeconds: number = SESSION_MAX_AGE_SECONDS
): Promise<void> {
  const cookieStore = await cookies();
  /* Flag Secure : uniquement si le trafic est réellement servi en HTTPS
     (x-forwarded-proto). Un flag basé sur NODE_ENV casse la connexion sur les
     déploiements HTTP en LAN (ex. http://192.168.x.x:3000) : Chrome refuse
     d'enregistrer un cookie Secure non-HTTPS et la session ne survit pas. */
  const headerStore = await headers();
  const proto = (headerStore.get("x-forwarded-proto") ?? "http").split(",")[0].trim();
  cookieStore.set(SESSION_COOKIE, createSessionToken(payload, maxAgeSeconds), {
    httpOnly: true,
    sameSite: "lax",
    secure: proto === "https",
    maxAge: maxAgeSeconds,
    path: "/",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
}

export const sessionCookieName = SESSION_COOKIE;
