// JWT sign/verify compatible Edge Runtime (middleware) et Node.
import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "webgiverse_token";
const encoder = new TextEncoder();

function getSecretKey() {
  const secret = process.env.AUTH_SECRET || "webgiverse_dev_secret_change_me";
  return encoder.encode(secret);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "SUPPORT" | "DEVELOPER" | "CLIENT";
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email, name: payload.name, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub) return null;
    return {
      sub: payload.sub,
      email: (payload.email as string) ?? "",
      name: (payload.name as string) ?? "",
      role: (payload.role as SessionPayload["role"]) ?? "CLIENT",
    };
  } catch {
    return null;
  }
}
