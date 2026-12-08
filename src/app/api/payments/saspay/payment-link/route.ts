// ============================================================
// WEBGIVEVERSE — Lien de paiement checkout pour une facture (ADMIN)
// ------------------------------------------------------------
// POST /api/payments/saspay/payment-link (rôle ADMIN requis)
// Body : { invoiceId }
//
// Scénario 3 : Clément génère depuis l'espace admin un lien de paiement
// SasPay (page hébergée multi-moyens) lié à une facture PENDING d'un
// client. Le client paie le lien → webhook signé → facture PAID.
// ⚠️ Idempotency-Key non supportée par SasPay sur /checkout-sessions/ :
// la session existante (PENDING, < 15 min) est réutilisée.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { saspay, saspayUserMessage } from "@/lib/saspay";
import { newTransactionReference, returnUrlFor } from "@/lib/payments";

const bodySchema = z.object({ invoiceId: z.string().trim().min(1).max(64) });

/** Montant SasPay en chaîne décimale. */
const toDecimal = (amount: number): string => amount.toFixed(2);

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentification requise" }, { status: 401 });
  }
  // Capacité finance (RBAC) : SUPER_ADMIN, ADMIN, MANAGER uniquement.
  if (!["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(user.role)) {
    return NextResponse.json({ error: "Accès refusé : capacité finance requise" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invoiceId requis" }, { status: 400 });
  }

  const invoice = await db.invoice.findUnique({
    where: { id: parsed.data.invoiceId },
    include: { user: { select: { email: true, name: true } } },
  });
  if (!invoice) {
    return NextResponse.json({ error: "Facture introuvable" }, { status: 404 });
  }
  if (invoice.status !== "PENDING") {
    return NextResponse.json({ error: "Cette facture est déjà payée ou annulée" }, { status: 400 });
  }

  // Session récente réutilisable (anti double-clic, 15 min).
  const recent = await db.transaction.findFirst({
    where: {
      invoiceId: invoice.id,
      flow: "CHECKOUT",
      status: "PENDING",
      redirectUrl: { not: null },
      createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
    },
    orderBy: { createdAt: "desc" },
  });
  if (recent?.redirectUrl) {
    return NextResponse.json({
      checkoutUrl: recent.redirectUrl,
      reference: recent.reference,
      reused: true,
    });
  }

  const reference = newTransactionReference();
  const currency = invoice.currency === "FCFA" ? "XOF" : invoice.currency;
  const description = `Facture ${invoice.number} — ${invoice.title}`;

  const transaction = await db.transaction.create({
    data: {
      reference,
      idempotencyKey: crypto.randomUUID(),
      flow: "CHECKOUT",
      kind: "INVOICE",
      invoiceId: invoice.id,
      userId: invoice.userId,
      amount: invoice.amount,
      currency,
      customerEmail: invoice.user.email,
      customerName: invoice.user.name,
      description,
      status: "PENDING",
    },
  });

  try {
    const session = await saspay.createCheckoutSession({
      amount: toDecimal(invoice.amount),
      currency,
      customer_email: invoice.user.email,
      customer_name: invoice.user.name,
      description,
      return_url: returnUrlFor("INVOICE"),
      metadata: { reference, kind: "INVOICE", invoiceId: invoice.id, app: "webgiverse" },
    });

    await db.transaction.update({
      where: { id: transaction.id },
      data: {
        checkoutSessionId: session.id,
        redirectUrl: session.checkout_url,
        saspayReference: session.slug,
        rawResponse: session as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ checkoutUrl: session.checkout_url, reference, reused: false });
  } catch (err) {
    const reason = saspayUserMessage(err);
    await db.transaction.update({
      where: { id: transaction.id },
      data: { status: "FAILED", failureReason: reason },
    });
    return NextResponse.json({ error: reason, reference }, { status: 502 });
  }
}
