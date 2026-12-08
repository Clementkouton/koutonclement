// ============================================================
// WEBGIVEVERSE — Webhook SasPay (point de réception unique)
// ------------------------------------------------------------
// POST /api/webhooks/saspay
//
// SÉCURITÉ (obligatoire avant TOUTE activation de service ou facture) :
//  1. Signature HMAC-SHA256 hex du corps BRUT : HMAC(secret, timestamp + "." + body)
//     — en-têtes X-Webhook-Signature / X-Webhook-Timestamp / X-Webhook-Event.
//  2. Âge du timestamp ≤ 300 s (sinon un webhook intercepté resterait rejouable).
//  3. Comparaison en temps constant.
//  4. Idempotence : WebhookEvent.eventId unique + règlement dans la MÊME
//     transaction Prisma → un renvoi (retry SasPay 5 tentatives / 2 h, ou
//     relance manuelle depuis le dashboard) ne crédite JAMAIS deux fois.
//
// Événements : transaction.success | transaction.failed | transaction.cancelled
//              transaction.created (info) | webhook.test
// Réponses   : 200 (traité / doublon / event inconnu), 404 (transaction
//              interne pas encore liée → SasPay réessaiera), 401 (signature).
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { processSaspayWebhook } from "@/lib/settlement";

const TIMESTAMP_TOLERANCE_SEC = 300;

function signaturesMatch(expectedHex: string, received: string | null): boolean {
  if (!received) return false;
  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(received.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-webhook-signature");
  const timestamp = request.headers.get("x-webhook-timestamp");
  const eventName = request.headers.get("x-webhook-event") ?? "";

  // ---------- 0) Secret configuré (exigence : pas de tolérance dev) ----------
  const secret = process.env.SASPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[saspay-webhook] SASPAY_WEBHOOK_SECRET non configuré — webhook refusé");
    return NextResponse.json({ error: "Webhook non configuré" }, { status: 500 });
  }

  // ---------- 1) Âge du timestamp ----------
  const ts = Number(timestamp);
  if (!timestamp || !Number.isFinite(ts)) {
    return NextResponse.json({ error: "Horodatage manquant ou invalide" }, { status: 401 });
  }
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - ts) > TIMESTAMP_TOLERANCE_SEC) {
    return NextResponse.json({ error: "Horodatage expiré" }, { status: 401 });
  }

  // ---------- 2) Signature HMAC sur timestamp + corps brut ----------
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  if (!signaturesMatch(expected, signature)) {
    console.warn("[saspay-webhook] Signature invalide rejetée");
    return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  }

  // ---------- 3) Payload { event, data } ----------
  let payload: { event?: unknown; data?: unknown };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const event = typeof payload.event === "string" ? payload.event : eventName;
  const data = payload.data;
  if (!event || !data || typeof data !== "object" || Array.isArray(data)) {
    return NextResponse.json({ error: "Payload webhook invalide (event/data attendus)" }, { status: 400 });
  }

  // ---------- 4) Idempotence + règlement atomique ----------
  try {
    const result = await processSaspayWebhook(event, data as Record<string, unknown>);

    if (result.outcome === "UNKNOWN_TRANSACTION") {
      // Transaction interne pas encore liée (ex. checkout dont l'id de
      // paiement vient d'être créé) : 404 → SasPay réessaiera (5 tentatives
      // jusqu'à +2 h) ; en parallèle le polling réconcilie.
      console.warn(`[saspay-webhook] Transaction introuvable pour ${event}`);
      return NextResponse.json({ received: true, outcome: "unknown_transaction" }, { status: 404 });
    }

    if (result.outcome === "DUPLICATE") {
      console.log(`[saspay-webhook] Doublon ignoré (${event})`);
      return NextResponse.json({ received: true, outcome: "duplicate" });
    }

    if (result.outcome === "UNKNOWN_EVENT") {
      console.log(`[saspay-webhook] Événement non géré : ${event}`);
      return NextResponse.json({ received: true, outcome: "ignored", event });
    }

    console.log(`[saspay-webhook] ${event} → ${result.action ?? "ok"} (${result.reference ?? "-"})`);
    return NextResponse.json({
      received: true,
      outcome: "processed",
      action: result.action,
      reference: result.reference,
    });
  } catch (err) {
    console.error("[saspay-webhook] Erreur de traitement :", err);
    // Erreur interne → 500 : SasPay réessaiera selon sa politique.
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
}
