// ============================================================
// WEBGIVEVERSE — Règlement des transactions SasPay (atomique & idempotent)
// ------------------------------------------------------------
// Toute activation de plan / ajout de crédits / passage de facture en PAID
// passe EXCLUSIVEMENT par ces fonctions :
//   - processSaspayWebhook() : webhook signé SasPay (chemin principal)
//   - applySettlement()      : revérification gateway depuis le polling
// Les deux sont idempotents : rejouer un webhook ou re-poller un paiement
// déjà réglé ne crédite JAMAIS deux fois le client.
// ============================================================

import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { PLAN_CREDITS, type SasPayPlanType } from "@/lib/payments";

type TxClient = Prisma.TransactionClient;
type TxRow = Prisma.TransactionGetPayload<Record<never, never>>;
export type TerminalStatus = "SUCCESS" | "FAILED" | "EXPIRED" | "CANCELED";

const TERMINAL: readonly string[] = ["SUCCESS", "FAILED", "EXPIRED", "CANCELED"];

export function isTerminalStatus(status: string): boolean {
  return TERMINAL.includes(status);
}

/** Normalise un statut SasPay (payment, verify, session checkout) vers notre enum. */
export function mapSaspayStatus(raw: string | null | undefined): TerminalStatus | "PENDING" {
  switch ((raw ?? "").toUpperCase()) {
    case "SUCCESS":
    case "PAID":
      return "SUCCESS";
    case "FAILED":
      return "FAILED";
    case "EXPIRED":
      return "EXPIRED";
    case "CANCELLED":
    case "CANCELED":
      return "CANCELED";
    default:
      return "PENDING";
  }
}

interface SettleExtras {
  saspayId?: string | null;
  saspayReference?: string | null;
  failureReason?: string | null;
}

/**
 * Applique l'effet métier d'un statut terminal — DOIT être appelé dans une
 * transaction Prisma, après avoir vérifié que la ligne est encore PENDING.
 */
async function settleTransaction(
  tx: TxClient,
  t: TxRow,
  target: TerminalStatus,
  extras: SettleExtras,
): Promise<void> {
  if (target === "SUCCESS") {
    await tx.transaction.update({
      where: { id: t.id },
      data: {
        status: "SUCCESS",
        paidAt: new Date(),
        saspayId: extras.saspayId ?? t.saspayId,
        saspayReference: extras.saspayReference ?? t.saspayReference,
        failureReason: null,
      },
    });

    // Scénario 3 : facture payée via lien / page hébergée / push USSD.
    if (t.invoiceId) {
      await tx.invoice.update({ where: { id: t.invoiceId }, data: { status: "PAID" } });
    }

    // Scénario 1 & 2 : recharge de crédits IA.
    if (t.kind === "CREDITS" && t.credits && t.credits > 0) {
      await tx.user.update({
        where: { id: t.userId },
        data: { creditsTotal: { increment: t.credits } },
      });
    }

    // Scénario 1 & 2 : souscription de plan (activation + crédits du plan).
    if (t.kind === "PLAN" && t.planType) {
      const renewsAt = new Date();
      renewsAt.setDate(renewsAt.getDate() + 30);
      await tx.user.update({
        where: { id: t.userId },
        data: {
          planType: t.planType,
          planStatus: "active",
          planRenewsAt: renewsAt,
          creditsTotal: { increment: PLAN_CREDITS[t.planType as SasPayPlanType] },
        },
      });
    }

    await tx.auditLog.create({
      data: {
        userId: t.userId,
        actor: "SYSTEM",
        type: "payment.success",
        severity: "INFO",
        category: "PAYMENTS",
        message: `Paiement confirmé — ${t.description ?? t.reference} (${t.reference})`,
        meta: {
          transactionId: t.id,
          reference: t.reference,
          kind: t.kind,
          amount: t.amount,
          currency: t.currency,
          network: t.network,
          credits: t.credits ?? null,
          planType: t.planType ?? null,
          invoiceId: t.invoiceId ?? null,
        },
      },
    });
    return;
  }

  // Statuts non réussis : FAILED / EXPIRED / CANCELED — rien n'est crédité.
  const label =
    target === "FAILED" ? "échoué" : target === "EXPIRED" ? "expiré" : "annulé";
  await tx.transaction.update({
    where: { id: t.id },
    data: {
      status: target,
      failureReason: extras.failureReason ?? null,
      saspayId: extras.saspayId ?? t.saspayId,
      saspayReference: extras.saspayReference ?? t.saspayReference,
    },
  });
  await tx.auditLog.create({
    data: {
      userId: t.userId,
      actor: "SYSTEM",
      type: "payment.failed",
    severity: "ERROR",
    category: "PAYMENTS",
      message: `Paiement ${label} — ${t.description ?? t.reference} (${t.reference})`,
      meta: {
        transactionId: t.id,
        reference: t.reference,
        kind: t.kind,
        status: target,
        failureReason: extras.failureReason ?? null,
      },
    },
  });
}

/**
 * Réconciliation serveur (polling statut / filet de sécurité sans webhook) :
 * applique un statut terminal obtenu auprès du gateway SasPay.
 */
export async function applySettlement(params: {
  reference: string;
  terminal: TerminalStatus;
  saspayId?: string | null;
  saspayReference?: string | null;
  failureReason?: string | null;
  source: string;
}): Promise<{ outcome: "SETTLED" | "ALREADY_SETTLED" | "NOT_FOUND" }> {
  return db.$transaction(async (tx) => {
    const t = await tx.transaction.findUnique({ where: { reference: params.reference } });
    if (!t) return { outcome: "NOT_FOUND" as const };
    if (isTerminalStatus(t.status)) return { outcome: "ALREADY_SETTLED" as const };

    await settleTransaction(tx, t, params.terminal, {
      saspayId: params.saspayId,
      saspayReference: params.saspayReference,
      failureReason: params.failureReason,
    });
    return { outcome: "SETTLED" as const };
  });
}

export type WebhookOutcome = "PROCESSED" | "DUPLICATE" | "UNKNOWN_TRANSACTION" | "UNKNOWN_EVENT";

export interface WebhookResult {
  outcome: WebhookOutcome;
  event: string;
  reference?: string;
  action?: string;
}

/**
 * Traite un événement webhook SasPay déjà authentifié (signature vérifiée).
 * Idempotence : la table WebhookEvent garantit qu'un renvoi (retry SasPay ou
 * relance manuelle) ne déclenche qu'un seul règlement — l'insertion de
 * l'événement et le règlement partagent la MÊME transaction Prisma.
 */
export async function processSaspayWebhook(
  event: string,
  data: Record<string, unknown>,
): Promise<WebhookResult> {
  const saspayId = typeof data.id === "string" && data.id ? data.id : null;
  const saspayRef =
    typeof data.reference === "string" && data.reference ? data.reference : null;
  const metadata = (data.metadata ?? null) as Record<string, unknown> | null;
  const metaRef =
    metadata && typeof metadata.reference === "string" ? metadata.reference : null;
  const statusRaw = typeof data.status === "string" ? data.status : null;
  const failureRaw =
    typeof data.failure_reason === "string"
      ? data.failure_reason
      : typeof data.reason === "string"
        ? data.reason
        : null;

  const eventId = `${event}:${saspayId ?? saspayRef ?? "sans-reference"}`;

  return db.$transaction(async (tx) => {
    // 1) Idempotence webhook — contrainte unique sur WebhookEvent.eventId.
    try {
      await tx.webhookEvent.create({
        data: {
          eventId,
          eventType: event,
          reference: saspayRef ?? metaRef,
          payload: data as Prisma.InputJsonValue,
          processedAt: new Date(),
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        return { outcome: "DUPLICATE" as const, event };
      }
      throw err;
    }

    // 2) Localisation de la transaction interne :
    //    id SasPay → session checkout → référence SasPay → metadata.reference.
    let t: TxRow | null = null;
    if (saspayId) {
      t = await tx.transaction.findFirst({
        where: { OR: [{ saspayId }, { checkoutSessionId: saspayId }] },
      });
    }
    if (!t && saspayRef) {
      t = await tx.transaction.findFirst({ where: { saspayReference: saspayRef } });
    }
    if (!t && metaRef) {
      t = await tx.transaction.findUnique({ where: { reference: metaRef } });
    }
    if (!t) {
      return { outcome: "UNKNOWN_TRANSACTION" as const, event };
    }

    // 3) Sémantique de l'événement (catalogue SasPay : transaction.*).
    if (event === "transaction.created") {
      return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "info" };
    }
    if (event === "transaction.success") {
      if (isTerminalStatus(t.status)) {
        return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "already_settled" };
      }
      await settleTransaction(tx, t, "SUCCESS", { saspayId, saspayReference: saspayRef });
      return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "settled" };
    }
    if (event === "transaction.failed") {
      if (isTerminalStatus(t.status)) {
        return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "already_settled" };
      }
      await settleTransaction(tx, t, "FAILED", {
        saspayId,
        saspayReference: saspayRef,
        failureReason: failureRaw ?? "Paiement refusé par l'opérateur",
      });
      return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "marked_failed" };
    }
    if (event === "transaction.cancelled") {
      if (isTerminalStatus(t.status)) {
        return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "already_settled" };
      }
      await settleTransaction(tx, t, "CANCELED", {
        saspayId,
        saspayReference: saspayRef,
        failureReason: "Paiement annulé par l'utilisateur",
      });
      return { outcome: "PROCESSED" as const, event, reference: t.reference, action: "marked_canceled" };
    }

    return { outcome: "UNKNOWN_EVENT" as const, event };
  });
}
