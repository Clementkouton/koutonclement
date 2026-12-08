// ============================================================
// SMOKE TEST SASPAY — scénarios 1 à 4 (app sur :3000, mock sur :9400)
// Usage : node scripts/saspay-smoke.mjs   (DATABASE_URL lue dans webgiverse/.env)
// ============================================================

import crypto from "node:crypto";
import fs from "node:fs";
import pg from "../node_modules/pg/lib/index.js";

// ---------- Config ----------
const APP = "http://localhost:3000";
const SECRET = "dev-saspay-webhook-secret";
const envText = fs.readFileSync(new URL("../.env", import.meta.url), "utf8");
const DATABASE_URL = envText.match(/^DATABASE_URL="([^"]+)"/m)?.[1];
const pool = new pg.Pool({ connectionString: DATABASE_URL });
const q = (text, params) => pool.query(text, params);

let pass = 0;
let fail = 0;
const ok = (label, cond, extra = "") => {
  if (cond) {
    pass++;
    console.log(`  ✅ ${label}${extra ? ` — ${extra}` : ""}`);
  } else {
    fail++;
    console.log(`  ❌ ${label}${extra ? ` — ${extra}` : ""}`);
  }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- HTTP helpers ----------
function cookieFrom(res) {
  const raw = res.headers.getSetCookie?.() ?? [];
  return raw.map((c) => c.split(";")[0]).join("; ");
}

async function login(email, password) {
  const res = await fetch(`${APP}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(`Login ${email} échoué: ${res.status}`);
  return cookieFrom(res);
}

async function post(cookie, path, body, headers = {}) {
  return fetch(`${APP}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}), ...headers },
    body: JSON.stringify(body),
  });
}

async function get(cookie, path) {
  return fetch(`${APP}${path}`, { headers: cookie ? { Cookie: cookie } : {} });
}

/** Envoie un webhook SasPay signé (HMAC secret sur `${ts}.${corps}`). */
async function sendWebhook(event, data, { badSignature = false, staleTs = false } = {}) {
  const body = JSON.stringify({ event, data });
  const ts = staleTs ? Math.floor(Date.now() / 1000) - 3600 : Math.floor(Date.now() / 1000);
  let sig = crypto.createHmac("sha256", SECRET).update(`${ts}.${body}`).digest("hex");
  if (badSignature) sig = "0".repeat(64);
  return fetch(`${APP}/api/webhooks/saspay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Webhook-Signature": sig,
      "X-Webhook-Timestamp": String(ts),
      "X-Webhook-Event": event,
    },
    body,
  });
}

/** Sonde /status jusqu'à un statut terminal (ou timeout). */
async function pollUntilTerminal(cookie, reference, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let last = null;
  while (Date.now() < deadline) {
    const res = await get(cookie, `/api/payments/saspay/status/${reference}`);
    if (!res.ok) return { status: `HTTP_${res.status}`, terminal: false };
    last = await res.json();
    if (last.terminal) return last;
    await sleep(2000);
  }
  return last ?? { status: "NO_POLL", terminal: false };
}

const clientUser = async () =>
  (await q(`SELECT id, "creditsTotal", "planType" FROM "User" WHERE email='client@webgiverse.bj'`)).rows[0];

// ============================================================
async function main() {
  console.log("— Préparation (comptes, factures de test) —");
  const clientCookie = await login("client@webgiverse.bj", "demo1234");
  const adminCookie = await login("admin@webgiverse.bj", "demo1234");
  const base = await clientUser();
  const stamp = Date.now();
  const invFail = `INV-T${stamp}-A`;
  const invLink = `INV-T${stamp}-B`;
  await q(
    `INSERT INTO "Invoice" (id, "userId", number, title, amount, currency, status)
     VALUES (gen_random_uuid()::text, $1, $2, 'Test échec & retry', 85000, 'FCFA', 'PENDING'),
            (gen_random_uuid()::text, $1, $3, 'Test lien checkout', 120000, 'FCFA', 'PENDING')`,
    [base.id, invFail, invLink],
  );
  const invFailRow = (await q(`SELECT id FROM "Invoice" WHERE number=$1`, [invFail])).rows[0];
  const invLinkRow = (await q(`SELECT id FROM "Invoice" WHERE number=$1`, [invLink])).rows[0];
  console.log(`  crédits initiaux: ${base.creditsTotal}, plan: ${base.planType}`);

  // ---------- 1) Sécurité webhook ----------
  console.log("\n[1] Sécurité du webhook SasPay");
  {
    const bad = await sendWebhook("webhook.test", { id: "x" }, { badSignature: true });
    ok("signature invalide → 401", bad.status === 401);
    const stale = await sendWebhook("webhook.test", { id: "x" }, { staleTs: true });
    ok("timestamp > 300 s → 401", stale.status === 401);
    const noSig = await fetch(`${APP}/api/webhooks/saspay`, { method: "POST", body: "{}" });
    ok("sans en-têtes → 401", noSig.status === 401);
    const unknown = await sendWebhook("webhook.test", { id: "test-1", status: "SUCCESS" });
    ok("webhook.test signé → 200 traité", unknown.status === 200);
    const unknownTx = await sendWebhook("transaction.success", {
      id: `tx-inconnue-${stamp}`, status: "SUCCESS",
    });
    ok("transaction inconnue → 404 (SasPay réessaiera)", unknownTx.status === 404);
  }

  // ---------- 2) Scénario 1 : Mobile Money USSD + webhook (crédits) ----------
  console.log("\n[2] Scénario 1 — push USSD crédits + webhook idempotent");
  {
    const res = await post(clientCookie, "/api/payments/saspay/initiate", {
      kind: "CREDITS", productKey: "PACK_500", method: "mobile_money",
      country: "BJ", network: "mtn_bj", phone: "+229 97 50 50 50",
    });
    const data = await res.json();
    ok("initiate 200", res.status === 200, `réf ${data.reference}`);
    ok("statut PENDING + instructions USSD", data.status === "PENDING" && typeof data.instructions === "string");

    const st1 = await get(clientCookie, `/api/payments/saspay/status/${data.reference}`);
    const s1 = await st1.json();
    ok("premier poll → PENDING", s1.status === "PENDING" && s1.terminal === false);

    const txRow = (await q(`SELECT "saspayId", "saspayReference" FROM "Transaction" WHERE reference=$1`, [data.reference])).rows[0];
    const before = (await clientUser()).creditsTotal;
    const w1 = await sendWebhook("transaction.success", {
      id: txRow.saspayId, reference: txRow.saspayReference, status: "SUCCESS",
      amount: "10000.00", fee: "250.00", net_amount: "10000.00", currency: "XOF",
      country: "BJ", network: "mtn_bj", msisdn: "22997505050",
    });
    const w2 = await sendWebhook("transaction.success", {
      id: txRow.saspayId, reference: txRow.saspayReference, status: "SUCCESS",
      amount: "10000.00", fee: "250.00", net_amount: "10000.00", currency: "XOF",
      country: "BJ", network: "mtn_bj", msisdn: "22997505050",
    });
    const r1 = await w1.json();
    const r2 = await w2.json();
    ok("1er webhook → processed/settled", w1.status === 200 && r1.action === "settled");
    ok("2e webhook → duplicate (idempotence)", w2.status === 200 && r2.outcome === "duplicate");

    const after = (await clientUser()).creditsTotal;
    ok("crédits crédités UNE fois (+500)", after === before + 500, `${before} → ${after}`);
    const events = await q(`SELECT COUNT(*)::int AS n FROM "WebhookEvent" WHERE "eventId" LIKE 'transaction.success:%' AND payload->>'id'=$1`, [txRow.saspayId]);
    ok("WebhookEvent enregistré (1 ligne)", events.rows[0].n === 1);
    const logs = await q(`SELECT COUNT(*)::int AS n FROM "ActivityLog" WHERE type='payment.success' AND message LIKE '%' || $1 || '%'`, [data.reference]);
    ok("ActivityLog payment.success", logs.rows[0].n === 1);
  }

  // ---------- 3) Scénario 4 : échec USSD puis réessayer (facture) ----------
  console.log("\n[3] Scénario 4 — échec (solde insuffisant) puis Réessayer");
  {
    const res = await post(clientCookie, "/api/payments/saspay/initiate", {
      kind: "INVOICE", invoiceId: invFailRow.id, method: "mobile_money",
      country: "BJ", network: "moov_bj", phone: "+22990000001",
    });
    const data = await res.json();
    ok("tentative 1 initiée", res.status === 200, `réf ${data.reference}`);

    const failed = await pollUntilTerminal(clientCookie, data.reference, 15000);
    ok("statut final FAILED", failed.status === "FAILED", failed.failureReason ?? "");
    const invStatus = (await q(`SELECT status FROM "Invoice" WHERE id=$1`, [invFailRow.id])).rows[0].status;
    ok("facture toujours PENDING après échec", invStatus === "PENDING");

    // Bouton « Réessayer » : nouvelle tentative = nouvelle référence, même facture
    const retry = await post(clientCookie, "/api/payments/saspay/initiate", {
      kind: "INVOICE", invoiceId: invFailRow.id, method: "mobile_money",
      country: "BJ", network: "mtn_bj", phone: "+229 97 50 50 05",
    });
    const retryData = await retry.json();
    ok("réessayer → nouvelle référence", retry.status === 200 && retryData.reference !== data.reference);

    const success = await pollUntilTerminal(clientCookie, retryData.reference, 30000);
    ok("réessayer → SUCCESS (polling seul, sans webhook)", success.status === "SUCCESS");
    const invPaid = (await q(`SELECT status FROM "Invoice" WHERE id=$1`, [invFailRow.id])).rows[0].status;
    ok("facture passée en PAID", invPaid === "PAID");
  }

  // ---------- 4) Scénario 2 : carte bancaire → redirection ----------
  console.log("\n[4] Scénario 2 — carte bancaire (return_url obligatoire, redirection)");
  {
    const res = await post(clientCookie, "/api/payments/saspay/initiate", {
      kind: "CREDITS", productKey: "PACK_500", method: "card",
      country: "BJ", phone: "+229 97 50 50 50",
    });
    const data = await res.json();
    ok("initiate card → REDIRECT", res.status === 200 && data.status === "REDIRECT");
    ok("redirectUrl = page hébergée mock", typeof data.redirectUrl === "string" && data.redirectUrl.includes("/hosted/"));
    const row = (await q(`SELECT network, "redirectUrl" IS NOT NULL AS has_url FROM "Transaction" WHERE reference=$1`, [data.reference])).rows[0];
    ok("Transaction network='card' + redirectUrl stockée", row.network === "card" && row.has_url);
  }

  // ---------- 5) Scénario 3 : lien de paiement checkout (admin) ----------
  console.log("\n[5] Scénario 3 — facture payée via lien de paiement admin");
  {
    const res = await post(adminCookie, "/api/payments/saspay/payment-link", { invoiceId: invLinkRow.id });
    const data = await res.json();
    ok("admin → lien checkout créé", res.status === 200 && typeof data.checkoutUrl === "string");
    const res2 = await post(adminCookie, "/api/payments/saspay/payment-link", { invoiceId: invLinkRow.id });
    const data2 = await res2.json();
    ok("2e appel → session réutilisée (anti double-clic)", data2.reused === true && data2.checkoutUrl === data.checkoutUrl);

    const forbidden = await post(clientCookie, "/api/payments/saspay/payment-link", { invoiceId: invLinkRow.id });
    ok("client non-admin → 403", forbidden.status === 403);

    const success = await pollUntilTerminal(clientCookie, data.reference, 30000);
    ok("polling client → SUCCESS (session PAID)", success.status === "SUCCESS");
    const invPaid = (await q(`SELECT status FROM "Invoice" WHERE id=$1`, [invLinkRow.id])).rows[0].status;
    ok("facture PAID", invPaid === "PAID");
  }

  // ---------- 6) Plan payé et réconcilié par polling seul (filet de sécurité) ----------
  console.log("\n[6] Plan AUTOMATION — réconciliation polling sans webhook");
  {
    const res = await post(clientCookie, "/api/payments/saspay/initiate", {
      kind: "PLAN", productKey: "AUTOMATION", method: "mobile_money",
      country: "BJ", network: "celtiis_bj", phone: "+229 97 50 50 50",
    });
    const data = await res.json();
    ok("initiate plan", res.status === 200, `réf ${data.reference}`);
    const before = (await clientUser()).creditsTotal;
    const final = await pollUntilTerminal(clientCookie, data.reference, 30000);
    ok("SUCCESS via verify/ gateway", final.status === "SUCCESS");
    const u = (await q(`SELECT "planType", "planStatus", "creditsTotal" FROM "User" WHERE id=$1`, [base.id])).rows[0];
    ok("planType=AUTOMATION actif", u.planType === "AUTOMATION" && u.planStatus === "active");
    ok("crédits plan ajoutés (+10000)", u.creditsTotal === before + 10000, `${before} → ${u.creditsTotal}`);
  }

  // ---------- 7) Anti double-clic softpay ----------
  console.log("\n[7] Anti double-clic softpay (60 s)");
  {
    const body = {
      kind: "CREDITS", productKey: "PACK_2000", method: "mobile_money",
      country: "BJ", network: "mtn_bj", phone: "+229 97 50 50 50",
    };
    const r1 = await (await post(clientCookie, "/api/payments/saspay/initiate", body)).json();
    const r2 = await (await post(clientCookie, "/api/payments/saspay/initiate", body)).json();
    ok("double-clic → même référence (reuse)", r1.reference === r2.reference && r2.reused === true);
  }

  console.log(`\n========== RÉSULTAT : ${pass} OK, ${fail} ÉCHEC(S) ==========`);
  await pool.end();
  process.exit(fail > 0 ? 1 : 0);
}

main().catch(async (err) => {
  console.error("ERREUR FATALE:", err);
  await pool.end().catch(() => {});
  process.exit(1);
});
