// ============================================================
// CLÉMENT LABS — Journal d'audit (AuditLog / table ActivityLog)
// ------------------------------------------------------------
// Point d'entrée unique pour toutes les écritures d'audit de la
// plateforme : connexions, conversions devis → facture, factures,
// relances prospects, envois de messages, changements de rôles
// équipe, activation maintenance, webhooks SasPay.
// L'écriture n'échoue JAMAIS : une panne d'audit ne doit jamais
// faire crasher une action métier (try/catch systématique).
// ============================================================

import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export type AuditSeverity = "INFO" | "WARNING" | "ERROR";

export type AuditCategory =
  | "AUTH"
  | "BILLING"
  | "MESSAGES"
  | "TEAM"
  | "SYSTEM"
  | "PAYMENTS"
  | "DELIVERIES"
  | "CLIENTS";

export interface AuditEntry {
  type: string; // ex. quote.converted | team.role_updated | auth.login_failed
  message: string;
  userId?: string | null; // utilisateur concerné / auteur technique
  actor?: "SYSTEM" | "CLIENT" | "ADMIN";
  meta?: Record<string, unknown> | null;
  severity?: AuditSeverity;
  category?: AuditCategory;
}

/** Écrit une entrée d'audit — ne lève jamais d'exception. */
export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        type: entry.type,
        message: entry.message.slice(0, 2000),
        userId: entry.userId ?? null,
        actor: entry.actor ?? "SYSTEM",
        severity: entry.severity ?? "INFO",
        category: entry.category ?? "SYSTEM",
        meta:
          entry.meta === undefined || entry.meta === null
            ? undefined
            : (entry.meta as Prisma.InputJsonValue),
      },
    });
  } catch (error) {
    console.error("[audit] écriture impossible :", error instanceof Error ? error.message : error);
  }
}
