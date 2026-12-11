// ============================================================
// WEBGIVEVERSE — Initiation de paiement SasPay
// ------------------------------------------------------------
// POST /api/payments/saspay/initiate (session requise)
//
// LES 4 SCÉNARIOS :
//  1. Mobile Money direct (Softpay / push USSD) : country + network + phone
//  2. Carte / crypto / checkout hébergé : return_url OBLIGATOIRE puis
//     redirection vers checkout_url renvoyé par SasPay
//  3. Facture : montant relu depuis Prisma (invoiceId), statut PENDING → PAID
//     dès confirmation webhook (jamais depuis la redirection)
//  4. Échecs & retries : chaque tentative = une ligne Transaction avec sa
//     propre Idempotency-Key UUID v4 ; le "Réessayer" crée une nouvelle
//     tentative tout en conservant la même facture.
//
// MONTANT : recalculé STRICTEMENT côté serveur (registre ou facture en base),
// jamais lu depuis le navigateur.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma, type PlanType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  saspay,
  newIdempotencyKey,
  saspayUserMessage,
  type SoftpayRequest,
  type CheckoutSessionRequest,
} from "@/lib/saspay";
import {
  resolveProduct,
  normalizePhone,
  returnUrlFor,
  newTransactionReference,
  invoiceBelongsTo,
  CREDIT_PACKS,
} from "@/lib/payments";

const bodySchema = z
  .object({
    kind: z.enum(["PLAN", "CREDITS", "INVOICE"]),
    productKey: z.string().trim().min(1).max(64).optional(),
    invoiceId: z.string().trim().min(1).max(64).optional(),
    method: z.enum(["mobile_money", "card", "crypto", "checkout"]),
    country: z.string().trim().length(2).optional(),
    network: z.string().trim().min(2).max(32).optional(),
    phone: z.string().trim().min(6).max(30).optional(),
  })
  .superRefine((val, ctx) => {
    if ((val.kind === "PLAN" || val.kind === "CREDITS") && !val.productKey) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["productKey"], message: "Produit manquant" });
    }
    if (val.kind === "INVOICE" && !val.invoiceId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["invoiceId"], message: "Facture manquante" });
    }
    if (val.method === "mobile_money" && (!val.country || !val.network || !val.phone)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["network"], message: "Pays, réseau et téléphone requis" });
    }
    if ((val.method === "card" || val.method === "crypto") && (!val.country || !val.phone)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["phone"], message: "Pays et téléphone requis" });
    }
  });

/** Montant SasPay en chaîne décimale ("25000.00"). */
const toDecimal = (amount: number): string => amount.toFixed(2);

/** Recherche une tentative PENDING récemment créée (anti double-clic). */
async function findRecentPending(params: {
  userId: string;
  kind: "PLAN" | "CREDITS" | "INVOICE";
  productKey?: string;
  invoiceId?: string;
  network?: string;
  phone?: string;
  maxAgeSec: number;
}) {
  const since = new Date(Date.now() - params.maxAgeSec * 1000);
  return db.transaction.findFirst({
    where: {
      userId: params.userId,
      kind: params.kind,
      status: "PENDING",
      createdAt: { gte: since },
      planType: params.kind === "PLAN" ? (params.productKey as PlanType) : undefined,
      credits: params.kind === "CREDITS"
        ? (CREDIT_PACKS.find((p) => p.key === params.productKey)?.credits ?? undefined)
        : undefined,
      invoiceId: params.kind === "INVOICE" ? params.invoiceId : undefined,
      network: params.network ?? undefined,
      phone: params.phone ?? undefined,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentification requise" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message ?? "Requête invalide" }, { status: 400 });
  }
  const input = parsed.data;

  // ---------- 1) Montant recalculé côté serveur ----------
  const product = await resolveProduct(input.kind, input.productKey, input.invoiceId);
  if (!product) {
    return NextResponse.json(
      { error: input.kind === "INVOICE" ? "Facture introuvable" : "Produit inconnu" },
      { status: 400 },
    );
  }

  if (input.kind === "INVOICE" && input.invoiceId) {
    if (!(await invoiceBelongsTo(input.invoiceId, user.id))) {
      return NextResponse.json({ error: "Cette facture ne vous appartient pas" }, { status: 403 });
    }
    const invoice = await db.invoice.findUnique({ where: { id: input.invoiceId } });
    if (!invoice || invoice.status !== "PENDING") {
      return NextResponse.json({ error: "Cette facture est déjà payée ou annulée" }, { status: 400 });
    }
  }

  // ---------- 2) Normalisation téléphone (E.164) ----------
  let phone: string | null = null;
  if (input.phone) {
    phone = normalizePhone(input.phone, input.country);
    if (!phone) {
      return NextResponse.json(
        { error: "Numéro de téléphone invalide — utilisez le format international (ex. +229 97 50 50 50)" },
        { status: 400 },
      );
    }
  }

  // ---------- 3) Anti double-clic ----------
  if (input.method === "checkout") {
    // SasPay ne supporte PAS Idempotency-Key sur /checkout-sessions/ : la
    // déduplication est faite ici (session récente réutilisée telle quelle).
    const recent = await findRecentPending({
      userId: user.id, kind: input.kind, productKey: input.productKey,
      invoiceId: input.invoiceId, maxAgeSec: 15 * 60,
    });
    if (recent?.redirectUrl) {
      return NextResponse.json({
        reference: recent.reference,
        status: "REDIRECT",
        redirectUrl: recent.redirectUrl,
        reused: true,
      });
    }
  } else {
    // Softpay : une demande identique (même réseau + numéro) datant de moins
    // de 60 s est réutilisée ; sinon nouvelle tentative légitime.
    const network = input.method === "mobile_money" ? input.network! : input.method;
    const recent = await findRecentPending({
      userId: user.id, kind: input.kind, productKey: input.productKey,
      invoiceId: input.invoiceId, network, phone: phone ?? undefined, maxAgeSec: 60,
    });
    if (recent) {
      return NextResponse.json({
        reference: recent.reference,
        status: recent.redirectUrl ? "REDIRECT" : "PENDING",
        redirectUrl: recent.redirectUrl ?? undefined,
        instructions: recent.ussdInstructions ?? undefined,
        reused: true,
      });
    }
  }

  // ---------- 4) Ligne Transaction (audit + idempotence) ----------
  const reference = newTransactionReference();
  const idempotencyKey = newIdempotencyKey();
  const flow = input.method === "checkout" ? "CHECKOUT" : "SOFTPAY";
  const network = input.method === "checkout" ? null : input.method === "mobile_money" ? input.network! : input.method;

  // Modules de paiement : pilotables depuis /dashboard/admin/system.
  const config = await db.systemConfig
    .findUnique({ where: { id: "platform" }, select: { saspaySoftpayEnabled: true, saspayCardEnabled: true } })
    .catch(() => null);
  if (config) {
    if (flow === "CHECKOUT" && !config.saspayCardEnabled) {
      return NextResponse.json(
        { error: "Le paiement carte / crypto est momentanément indisponible — utilisez le Mobile Money." },
        { status: 403 }
      );
    }
    if (flow === "SOFTPAY" && !config.saspaySoftpayEnabled) {
      return NextResponse.json(
        { error: "Le paiement Mobile Money est momentanément indisponible — utilisez la carte bancaire." },
        { status: 403 }
      );
    }
  }

  const [nameFirst, ...nameRest] = user.name.trim().split(/\s+/);
  const customerName = user.name.trim();

  const transaction = await db.transaction.create({
    data: {
      reference,
      idempotencyKey,
      flow,
      kind: input.kind,
      planType: input.kind === "PLAN" && input.productKey
        ? (input.productKey as PlanType)
        : null,
      credits: input.kind === "CREDITS"
        ? (product.credits ?? null)
        : null,
      invoiceId: input.kind === "INVOICE" ? (input.invoiceId ?? null) : null,
      userId: user.id,
      amount: product.amount,
      currency: product.currency,
      country: input.country ?? null,
      network,
      phone,
      customerEmail: user.email,
      customerName,
      description: product.label,
      status: "PENDING",
    },
  });

  // ---------- 5) Appel SasPay ----------
  try {
    if (flow === "SOFTPAY") {
      const softpayBody: SoftpayRequest = {
        amount: toDecimal(product.amount),
        currency: product.currency,
        country: input.country!.toUpperCase(),
        customer: {
          email: user.email,
          first_name: nameFirst || customerName,
          last_name: nameRest.join(" ") || customerName,
          phone: phone!,
        },
        network: network!,
        description: product.label,
        metadata: { reference, kind: input.kind, app: "webgiverse" },
        return_url: returnUrlFor(input.kind), // obligatoire pour card/crypto
      };
      const resp = await saspay.createSoftpay(softpayBody, idempotencyKey);

      // Branche 1 — compte virtuel bank transfer (allbanks_ng).
      const bank = resp.data?.bank_transfer;
      if (bank) {
        await db.transaction.update({
          where: { id: transaction.id },
          data: {
            saspayId: resp.id,
            status: "PENDING",
            ussdInstructions: `Virement ${bank.bank_name} — compte ${bank.account_number} (${bank.account_name}), montant attendu ${bank.amount_expected} ${bank.currency}, valable jusqu'au ${bank.expires_at}.`,
            rawResponse: resp as unknown as Prisma.InputJsonValue,
          },
        });
        return NextResponse.json({
          reference,
          status: "PENDING",
          paymentType: "bank_transfer",
          bankTransfer: bank,
          instructions: `Effectuez le virement indiqué puis validez — le statut est vérifié automatiquement.`,
        });
      }

      // Branche 2 — redirection imposée (Wave, Orange, Djamo, cartes…).
      if (resp.checkout_url && resp.checkout_url.trim() !== "") {
        await db.transaction.update({
          where: { id: transaction.id },
          data: {
            saspayId: resp.id,
            redirectUrl: resp.checkout_url,
            rawResponse: resp as unknown as Prisma.InputJsonValue,
          },
        });
        return NextResponse.json({
          reference,
          status: "REDIRECT",
          redirectUrl: resp.checkout_url,
        });
      }

      // Branche 3 — push USSD sur le téléphone du client.
      await db.transaction.update({
        where: { id: transaction.id },
        data: {
          saspayId: resp.id,
          ussdInstructions: resp.instructions ?? null,
          rawResponse: resp as unknown as Prisma.InputJsonValue,
        },
      });
      return NextResponse.json({
        reference,
        status: "PENDING",
        paymentType: "ussd",
        instructions:
          resp.instructions ??
          `Validez la demande USSD sur votre téléphone ${phone} pour finaliser le paiement.`,
      });
    }

    // ---------- Checkout hébergé (scénarios 2 & 3) ----------
    const sessionBody: CheckoutSessionRequest = {
      amount: toDecimal(product.amount),
      currency: product.currency,
      customer_email: user.email,
      customer_name: customerName,
      description: product.label,
      country: input.country?.toUpperCase(),
      customer_phone: phone ?? undefined,
      return_url: returnUrlFor(input.kind),
      metadata: { reference, kind: input.kind, app: "webgiverse" },
    };
    const session = await saspay.createCheckoutSession(sessionBody);

    await db.transaction.update({
      where: { id: transaction.id },
      data: {
        checkoutSessionId: session.id,
        redirectUrl: session.checkout_url,
        saspayReference: session.slug,
        rawResponse: session as unknown as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({
      reference,
      status: "REDIRECT",
      redirectUrl: session.checkout_url,
    });
  } catch (err) {
    // ---------- 6) Échec d'initiation : tentatives conservées (scénario 4) ----------
    const reason = saspayUserMessage(err);
    const raw =
      err instanceof Error
        ? { name: err.name, message: err.message, status: (err as { status?: number }).status ?? null }
        : { name: "UnknownError" };
    await db.transaction.update({
      where: { id: transaction.id },
      data: {
        status: "FAILED",
        failureReason: reason,
        rawResponse: raw as unknown as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({ error: reason, reference }, { status: 502 });
  }
}
