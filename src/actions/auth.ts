"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  loginSchema,
  registerSchema,
  requestCodeSchema,
  verifyCodeSchema,
  flattenZodErrors,
} from "@/lib/validators";
import { rateLimit, clientKeyFromParts } from "@/lib/rate-limit";
import {
  setSessionCookie,
  clearSessionCookie,
  SESSION_MAX_AGE_SECONDS,
  REMEMBER_ME_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { type LoginState, type RegisterState, type OtpRequestState, type OtpVerifyState } from "@/actions/types";

async function clientIp(): Promise<string> {
  const headerList = await headers();
  return headerList.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

/* Diagnostic lisible des erreurs de persistance : la plupart des échecs
   d'authentification à la première installation viennent de PostgreSQL qui
   n'est pas démarré ou des tables non créées (db:push). */
function databaseErrorMessage(error: unknown): string {
  console.error("[auth] erreur action:", error);
  const code =
    typeof error === "object" && error !== null && "code" in error ? String((error as { code?: unknown }).code) : "";
  const text = error instanceof Error ? error.message : String(error);
  /* Prisma 6+ lève parfois PrismaClientInitializationError sans code (errorCode: undefined) :
     on reconnaît donc aussi le cas par le message. */
  if (code === "P1001" || /can'?t reach database server/i.test(text)) {
    return "Base de données injoignable. Démarrez PostgreSQL puis relancez l'application (voir README, section « Démarrage rapide »).";
  }
  if (code === "P2021" || code === "P2022" || /table.*does not exist/i.test(text)) {
    return "Tables de la base absentes. Lancez « npm run db:push » puis « npm run db:seed » (voir README).";
  }
  return "Erreur serveur. Réessayez dans quelques instants.";
}

/* Connexion email + mot de passe (case « Se souvenir de moi » : session 30 jours). */
export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const ip = await clientIp();
  const limit = rateLimit(clientKeyFromParts(["login", ip]), 8, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Trop de tentatives de connexion. Réessayez dans ${limit.retryAfterSeconds} secondes.`,
      errors: {},
    };
  }

  const remember = formData.get("remember") === "on";

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Corrigez les champs signalés ci-dessous.",
      errors: flattenZodErrors(parsed.error),
    };
  }

  let user: { id: string; email: string; name: string; role: string; passwordHash: string } | null = null;
  try {
    user = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
      select: { id: true, email: true, name: true, role: true, passwordHash: true },
    });
  } catch (error) {
    return {
      status: "error",
      message: databaseErrorMessage(error),
      errors: {},
    };
  }

  const genericError = "Email ou mot de passe incorrect.";

  if (!user) {
    await bcrypt.compare(parsed.data.password, "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin");
    return { status: "error", message: genericError, errors: {} };
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!passwordMatches) {
    return { status: "error", message: genericError, errors: {} };
  }

  await setSessionCookie(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    remember ? REMEMBER_ME_MAX_AGE_SECONDS : SESSION_MAX_AGE_SECONDS
  );

  redirect("/espace-client/dashboard");
}

/* Création de compte client (rôle CLIENT, mot de passe bcrypt, session immédiate). */
export async function register(_prevState: RegisterState, formData: FormData): Promise<RegisterState> {
  const ip = await clientIp();
  const limit = rateLimit(clientKeyFromParts(["register", ip]), 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Trop de tentatives de création de compte. Réessayez dans ${limit.retryAfterSeconds} secondes.`,
      errors: {},
    };
  }

  const parsed = registerSchema.safeParse({
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Corrigez les champs signalés ci-dessous.",
      errors: flattenZodErrors(parsed.error),
    };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return {
        status: "error",
        message: "Un compte existe déjà avec cet email. Connectez-vous ou utilisez le lien magique.",
        errors: { email: "Email déjà utilisé." },
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        company: parsed.data.company || null,
        passwordHash,
        role: "CLIENT",
      },
      select: { id: true, email: true, name: true, role: true },
    });

    await setSessionCookie({ userId: user.id, email: user.email, name: user.name, role: user.role });
  } catch (error) {
    return {
      status: "error",
      message: databaseErrorMessage(error),
      errors: {},
    };
  }

  redirect("/espace-client/dashboard");
}

/* Connexion sans mot de passe — étape 1 : demande d'un code à 6 chiffres.
   SMTP non configuré en démo : le code est renvoyé à l'écran (champ devCode).
   En production, brancher un transport email ici et ne jamais renvoyer le code. */
export async function requestLoginCode(_prevState: OtpRequestState, formData: FormData): Promise<OtpRequestState> {
  const ip = await clientIp();
  const limit = rateLimit(clientKeyFromParts(["otp-request", ip]), 4, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Trop de demandes de code. Réessayez dans ${limit.retryAfterSeconds} secondes.`,
    };
  }

  const parsed = requestCodeSchema.safeParse({ email: String(formData.get("email") ?? "").trim() });
  if (!parsed.success) {
    return {
      status: "error",
      message: flattenZodErrors(parsed.error).email ?? "Adresse email invalide.",
    };
  }

  const email = parsed.data.email.toLowerCase();
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const codeHash = crypto.createHash("sha256").update(code + email).digest("hex");
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  try {
    // Invalide les codes précédents non consommés pour cet email
    await prisma.loginCode.updateMany({
      where: { email, consumed: false, expiresAt: { gt: new Date() } },
      data: { consumed: true },
    });
    await prisma.loginCode.create({ data: { email, codeHash, expiresAt } });
  } catch (error) {
    return {
      status: "error",
      message: databaseErrorMessage(error),
    };
  }

  return {
    status: "code_sent",
    message: "Code envoyé. Il expire dans 10 minutes.",
    devCode: code,
  };
}

/* Connexion sans mot de passe — étape 2 : vérification du code à 6 chiffres. */
export async function verifyLoginCode(_prevState: OtpVerifyState, formData: FormData): Promise<OtpVerifyState> {
  const ip = await clientIp();
  const limit = rateLimit(clientKeyFromParts(["otp-verify", ip]), 12, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Trop de tentatives. Réessayez dans ${limit.retryAfterSeconds} secondes.`,
    };
  }

  const parsed = verifyCodeSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    code: String(formData.get("code") ?? "").trim(),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: flattenZodErrors(parsed.error).code ?? "Code invalide.",
    };
  }

  const { email, code } = parsed.data;
  const codeHash = crypto.createHash("sha256").update(code + email).digest("hex");

  try {
    const loginCode = await prisma.loginCode.findFirst({
      where: { email, consumed: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      select: { id: true, codeHash: true, attempts: true },
    });

    const genericError = "Code invalide ou expiré. Demandez un nouveau code.";

    if (!loginCode) {
      return { status: "error", message: genericError };
    }
    if (loginCode.attempts >= 5) {
      return { status: "error", message: "Trop de tentatives sur ce code. Demandez un nouveau code." };
    }

    if (loginCode.codeHash !== codeHash) {
      await prisma.loginCode.update({ where: { id: loginCode.id }, data: { attempts: { increment: 1 } } });
      return { status: "error", message: "Code incorrect. Il vous reste des tentatives." };
    }

    await prisma.loginCode.update({ where: { id: loginCode.id }, data: { consumed: true } });

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!user) {
      return {
        status: "error",
        message: "Aucun compte n'existe avec cet email. Créez un compte d'abord.",
      };
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } catch (error) {
    return {
      status: "error",
      message: databaseErrorMessage(error),
    };
  }

  redirect("/espace-client/dashboard");
}

export async function logout(): Promise<void> {
  await clearSessionCookie();
  redirect("/espace-client/connexion");
}
