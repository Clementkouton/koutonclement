import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSessionCookie } from "@/lib/auth";
import { ADMIN_ROLES, type Role } from "@/lib/rbac";

const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

/** Journalise une tentative de connexion échouée (sécurité — AuditLog). */
async function logFailedLogin(email: string, userId: string | null) {
  try {
    await db.auditLog.create({
      data: {
        userId,
        actor: "SYSTEM",
        type: "auth.login.failed",
        message: `Tentative de connexion échouée pour ${email}`,
        severity: "WARNING",
        category: "AUTH",
        meta: { email },
      },
    });
  } catch {
    // Le journal ne doit jamais empêcher la réponse d'erreur au client.
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Requête invalide" },
        { status: 400 }
      );
    }
    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await db.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      await logFailedLogin(normalizedEmail, null);
      return NextResponse.json({ error: "E-mail ou mot de passe incorrect" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      await logFailedLogin(normalizedEmail, user.id);
      return NextResponse.json({ error: "E-mail ou mot de passe incorrect" }, { status: 401 });
    }

    // Compte suspendu par le Super Admin : connexion refusée.
    if (user.suspended) {
      return NextResponse.json(
        { error: "Compte suspendu — contactez le Super Admin de Clément Labs." },
        { status: 403 }
      );
    }

    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    // Journal d'audit : connexions de l'équipe uniquement (clients = bruit).
    if (ADMIN_ROLES.includes(user.role as Role)) {
      await db.auditLog.create({
        data: {
          userId: user.id,
          actor: "ADMIN",
          type: "auth.login",
          message: `Connexion réussie — ${user.email} (${user.role})`,
          severity: "INFO",
          category: "AUTH",
        },
      });
    }

    await createSessionCookie({ sub: user.id, email: user.email, name: user.name, role: user.role });

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur — réessayez" }, { status: 500 });
  }
}
