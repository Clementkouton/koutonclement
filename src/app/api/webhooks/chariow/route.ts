import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";

/**
 * WEBHOOK CHARIOW — activation automatique des plans & crédits.
 * ------------------------------------------------------------
 * Sécurité : signature HMAC-SHA256 du corps brut, comparée à l'en-tête
 * `x-chariow-signature` (format "sha256=<hex>") avec le secret
 * CHARIOW_WEBHOOK_SECRET. Comparaison en temps constant.
 *
 * Événements gérés (payload Chariow, tolérant aux variantes) :
 *  - payment.completed / order.completed / subscription.activated
 *  - subscription.renewed / subscription.started
 *  - subscription.canceled
 * Le payload doit contenir le client (customer.email) et le plan/produit.
 */

type PlanType = "STARTER" | "AUTOMATION" | "SAAS_ON_DEMAND";

const PLAN_CREDITS: Record<PlanType, number> = {
  STARTER: 2000,
  AUTOMATION: 10000,
  SAAS_ON_DEMAND: 50000,
};

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifySignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.CHARIOW_WEBHOOK_SECRET;
  if (!secret) {
    // Aucun secret configuré : on refuse en production, on tolère en dev.
    if (process.env.NODE_ENV === "production") return false;
    console.warn("[chariow] CHARIOW_WEBHOOK_SECRET non défini — signature ignorée (dev).");
    return true;
  }
  if (!signatureHeader) return false;

  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  // Tolère un en-tête sans préfixe "sha256="
  const received = signatureHeader.startsWith("sha256=") ? signatureHeader : "sha256=" + signatureHeader;
  return timingSafeEqual(expected, received);
}

function extractPlan(payload: Record<string, unknown>): PlanType | null {
  const haystack = JSON.stringify(payload).toLowerCase();
  if (haystack.includes("saas") || haystack.includes("sur mesure")) return "SAAS_ON_DEMAND";
  if (haystack.includes("automation") || haystack.includes("croissance") || haystack.includes("automatisation")) return "AUTOMATION";
  if (haystack.includes("starter") || haystack.includes("assistant")) return "STARTER";
  return null;
}

function extractEmail(payload: Record<string, unknown>): string | null {
  const data = (payload.data ?? payload) as Record<string, unknown>;
  const customer = (data.customer ?? (data as { customer?: Record<string, unknown> }).customer) as
    | Record<string, unknown>
    | undefined;
  const candidates: unknown[] = [
    customer?.email,
    data.email,
    (payload as { email?: unknown }).email,
  ];
  const found = candidates.find((c) => typeof c === "string" && c.includes("@"));
  return (found as string | undefined)?.toLowerCase() ?? null;
}

function extractCredits(payload: Record<string, unknown>): number | null {
  const data = (payload.data ?? payload) as Record<string, unknown>;
  for (const key of ["credits", "credits_amount", "api_credits"]) {
    const value = data[key];
    if (typeof value === "number" && value > 0) return value;
  }
  return null;
}

function isCancellation(payload: Record<string, unknown>): boolean {
  const event = String(payload.event ?? "");
  return event.includes("cancel") || event.includes("expire");
}

function isPaymentEvent(payload: Record<string, unknown>): boolean {
  const event = String(payload.event ?? "");
  return (
    event.includes("payment") ||
    event.includes("order") ||
    event.includes("subscription") ||
    event.length === 0 // webhook sans type d'événement : on traite par défaut
  );
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-chariow-signature");

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  if (!isPaymentEvent(payload)) {
    return NextResponse.json({ received: true, ignored: String(payload.event) });
  }

  const email = extractEmail(payload);
  if (!email) {
    return NextResponse.json({ error: "E-mail client introuvable dans le payload" }, { status: 422 });
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    // Client inconnu : on accepte le webhook (200) mais on le signale pour réconciliation.
    return NextResponse.json({ received: true, note: `Aucun utilisateur pour ${email}` });
  }

  if (isCancellation(payload)) {
    await db.user.update({
      where: { id: user.id },
      data: { planStatus: "canceled" },
    });
    return NextResponse.json({ received: true, action: "plan_canceled" });
  }

  const credits = extractCredits(payload);
  const plan = extractPlan(payload);
  const renewsAt = new Date();
  renewsAt.setDate(renewsAt.getDate() + 30);

  await db.user.update({
    where: { id: user.id },
    data: {
      planStatus: "active",
      planRenewsAt: renewsAt,
      planType: plan ?? user.planType ?? "AUTOMATION",
      ...(credits && credits > 0
        ? { creditsTotal: user.creditsTotal + credits }
        : plan
          ? { creditsTotal: user.creditsTotal + PLAN_CREDITS[plan] }
          : {}),
    },
  });

  console.log(`[chariow] Plan activé pour ${email}${plan ? ` (${plan})` : ""}${credits ? ` +${credits} crédits` : ""}`);
  return NextResponse.json({ received: true, action: "plan_activated" });
}
