// ============================================================
// WEBGIVEVERSE — Statut d'un paiement SasPay (polling sécurisé)
// ------------------------------------------------------------
// GET /api/payments/saspay/status/[reference] (session requise, propriétaire)
//
// L'interface sonde cette route toutes les 3 s pendant un push USSD.
// - Statut local déjà terminal → renvoyé tel quel (idempotent).
// - Statut local PENDING → revérification auprès du gateway SasPay
//   (GET /payments/{id}/verify/ ou /checkout-sessions/{id}/status/) et
//   réconciliation ATOMIQUE via applySettlement si un statut terminal
//   est obtenu. C'est un appel serveur à serveur — jamais la redirection
//   return_url — donc conforme à la règle « zéro livraison côté client ».
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { saspay } from "@/lib/saspay";
import {
  mapSaspayStatus,
  applySettlement,
  isTerminalStatus,
  type TerminalStatus,
} from "@/lib/settlement";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ reference: string }> },
) {
  const { reference } = await context.params;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentification requise" }, { status: 401 });
  }

  const transaction = await db.transaction.findUnique({
    where: { reference },
    include: { invoice: { select: { status: true, number: true } } },
  });
  if (!transaction || (transaction.userId !== user.id && !["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(user.role))) {
    // 404 (et non 403) pour ne pas révéler l'existence d'une référence.
    return NextResponse.json({ error: "Transaction introuvable" }, { status: 404 });
  }

  const elapsedSeconds = Math.max(
    0,
    Math.floor((Date.now() - transaction.createdAt.getTime()) / 1000),
  );

  const base = {
    reference: transaction.reference,
    amount: transaction.amount,
    currency: transaction.currency,
    label: transaction.description,
    network: transaction.network,
    flow: transaction.flow,
    kind: transaction.kind,
    elapsedSeconds,
    redirectUrl: transaction.redirectUrl,
    instructions: transaction.ussdInstructions,
  };

  // Déjà terminal en base (webhook déjà reçu) → réponse immédiate.
  if (isTerminalStatus(transaction.status)) {
    return NextResponse.json({
      ...base,
      status: transaction.status,
      terminal: true,
      failureReason: transaction.failureReason,
      invoiceStatus: transaction.invoice?.status ?? null,
      creditsGranted: transaction.kind === "CREDITS" ? transaction.credits : null,
    });
  }

  // ---------- PENDING → revérification gateway ----------
  let terminal: TerminalStatus | "PENDING" = "PENDING";
  let failureReason: string | null = null;
  let liveVerified = false;

  try {
    if (transaction.flow === "SOFTPAY" && transaction.saspayId) {
      const detail = await saspay.verifyPayment(transaction.saspayId);
      terminal = mapSaspayStatus(detail.status);
      liveVerified = true;
      if (terminal !== "PENDING") {
        await applySettlement({
          reference: transaction.reference,
          terminal,
          saspayId: detail.id,
          saspayReference: detail.reference ?? null,
          failureReason: null,
          source: "poll_softpay_verify",
        });
      }
    } else if (transaction.flow === "CHECKOUT" && transaction.checkoutSessionId) {
      const session = await saspay.getCheckoutStatus(transaction.checkoutSessionId);
      // La session "PAID" avec transaction_status SUCCESS → paiement réussi.
      terminal = mapSaspayStatus(session.transaction_status ?? (session.status === "PAID" ? "SUCCESS" : session.status));
      liveVerified = true;
      // Lien session → paiement SasPay (permet au webhook de matcher ensuite).
      if (session.transaction_id || session.transaction_reference) {
        await db.transaction.update({
          where: { id: transaction.id },
          data: {
            saspayId: session.transaction_id ?? undefined,
            saspayReference: session.transaction_reference ?? undefined,
          },
        });
      }
      if (terminal !== "PENDING") {
        await applySettlement({
          reference: transaction.reference,
          terminal,
          saspayId: session.transaction_id ?? null,
          saspayReference: session.transaction_reference ?? null,
          failureReason: null,
          source: "poll_checkout_status",
        });
      }
    }
  } catch {
    // Gateway momentanément injoignable : on reste en PENDING, le webhook
    // ou un prochain tick de polling réconciliera.
    failureReason = null;
  }

  if (!liveVerified || terminal === "PENDING") {
    return NextResponse.json({
      ...base,
      status: "PENDING",
      terminal: false,
      failureReason,
      invoiceStatus: transaction.invoice?.status ?? null,
      creditsGranted: null,
    });
  }

  // Rechargement post-règlement pour renvoyer les valeurs à jour.
  const fresh = await db.transaction.findUnique({
    where: { reference },
    include: { invoice: { select: { status: true, number: true } } },
  });

  return NextResponse.json({
    ...base,
    status: fresh?.status ?? terminal,
    terminal: true,
    failureReason: fresh?.failureReason ?? null,
    invoiceStatus: fresh?.invoice?.status ?? null,
    creditsGranted:
      fresh?.kind === "CREDITS" ? fresh.credits : null,
  });
}
