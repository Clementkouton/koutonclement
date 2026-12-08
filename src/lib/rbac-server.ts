// ============================================================
// WEBGIVEVERSE — Gardes RBAC côté serveur
// ------------------------------------------------------------
// requireRole : Server Actions & API Routes (lève une erreur).
// requirePageRole : pages serveur (redirige vers /dashboard).
// Les deux vérifient le JWT, le rôle EN BASE DE DONNÉES (pas
// seulement le claim du token) et l'état de suspension.
// ============================================================

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { can, type Role } from "@/lib/rbac";

type DbUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Charge l'utilisateur complet et vérifie la capacité demandée (ou le rôle). */
async function guard(allowed: Role[] | Parameters<typeof can>[1]): Promise<DbUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");
  if (user.suspended) throw new Error("COMPTE_SUSPENDU");

  const ok =
    Array.isArray(allowed)
      ? allowed.includes(user.role as Role)
      : can(user.role as Role, allowed);
  if (!ok) throw new Error("Accès refusé : rôle insuffisant pour cette action");

  return user;
}

/** Server Actions / API Routes : lève une erreur si non autorisé. */
export async function requireRole(allowed: Role[] | Parameters<typeof can>[1]): Promise<DbUser> {
  return guard(allowed);
}

/** Pages serveur : redirige si non autorisé (sans boucle pour un compte suspendu). */
export async function requirePageRole(
  allowed: Role[] | Parameters<typeof can>[1]
): Promise<DbUser> {
  try {
    return await guard(allowed);
  } catch (error) {
    if (error instanceof Error && error.message === "COMPTE_SUSPENDU") {
      redirect("/login?error=suspended");
    }
    redirect("/dashboard");
  }
}
