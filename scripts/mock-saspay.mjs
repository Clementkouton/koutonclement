// ============================================================
// MOCK SASPAY — serveur de test local (port 9400)
// ------------------------------------------------------------
// Simule l'API https://api.saspay.me/api/v1 d'après la doc officielle :
//   GET  /api/v1/countries/                     (public)
//   GET  /api/v1/networks/?page=&page_size=     (paginé, Bearer)
//   POST /api/v1/payments/softpay/              (Idempotency-Key)
//   GET  /api/v1/payments/{id}/verify/          (revérification gateway)
//   POST /api/v1/checkout-sessions/             (SANS Idempotency-Key)
//   GET  /api/v1/checkout-sessions/{id}/status/ (revérification gateway)
// Usage : node scripts/mock-saspay.mjs   (BASE_URL .env = http://127.0.0.1:9400)
// ============================================================

import http from "node:http";
import crypto from "node:crypto";

const PORT = 9400;
const now = () => Date.now();

/** Référentiel pays/réseaux (cohérent avec la doc). */
const countries = [
  { id: "6d1a3f2e-0001", iso_code: "BJ", name: "Bénin", default_currency: "XOF" },
  { id: "6d1a3f2e-0002", iso_code: "CI", name: "Côte d'Ivoire", default_currency: "XOF" },
  { id: "6d1a3f2e-0003", iso_code: "SN", name: "Sénégal", default_currency: "XOF" },
  { id: "6d1a3f2e-0004", iso_code: "TG", name: "Togo", default_currency: "XOF" },
  { id: "6d1a3f2e-0005", iso_code: "BF", name: "Burkina Faso", default_currency: "XOF" },
];

const networks = [
  ["mtn_bj", "MTN Mobile Money", "6d1a3f2e-0001"],
  ["moov_bj", "Moov Money", "6d1a3f2e-0001"],
  ["celtiis_bj", "Celtiis Cash", "6d1a3f2e-0001"],
  ["orange_ci", "Orange Money", "6d1a3f2e-0002"],
  ["mtn_ci", "MTN MoMo", "6d1a3f2e-0002"],
  ["wave_ci", "Wave", "6d1a3f2e-0002"],
  ["orange_sn", "Orange Money", "6d1a3f2e-0003"],
  ["wizall_sn", "Wizall", "6d1a3f2e-0003"],
  ["tmoney_tg", "T-Money", "6d1a3f2e-0004"],
  ["flooz_tg", "Flooz", "6d1a3f2e-0004"],
  ["orange_bf", "Orange Money", "6d1a3f2e-0005"],
  ["moov_bf", "Moov Money", "6d1a3f2e-0005"],
].map(([code, name, country], i) => ({
  id: `9b0c1d2e-${String(i + 1).padStart(4, "0")}`,
  country,
  code,
  name,
  is_active: true,
  created_at: "2026-01-05T08:00:00Z",
  updated_at: "2026-01-05T08:00:00Z",
}));

// ---------- Stockage en mémoire ----------

const payments = new Map(); // id → {id, reference, amount, currency, status, kind: "push"|"redirect"|"bank"|"fail", createdAt, phone, network}
const sessions = new Map(); // id → {id, slug, checkout_url, amount, currency, status, transactionId, transactionRef}
const idempotency = new Map(); // key → {bodyHash, status, response}

// Comportement piloté par le numéro de téléphone de test :
//   …00 → branche bank_transfer (compte virtuel)
//   …01 → échec (FAILED, solde insuffisant) après 4 s
//   …02 → reste PENDING 25 s (timeout côté test)
//   autre → push USSD puis SUCCESS après 9 s (3 ticks de polling)
function finalOutcomeFor(phone) {
  const digits = phone.replace(/\D/g, "");
  if (digits.endsWith("00")) return "bank";
  if (digits.endsWith("01")) return "fail";
  if (digits.endsWith("02")) return "stuck";
  return "success";
}

function scheduleTransition(id, outcome) {
  if (outcome === "fail") {
    setTimeout(() => {
      const p = payments.get(id);
      if (p && p.status === "PENDING") p.status = "FAILED";
    }, 4000);
  } else if (outcome === "success") {
    setTimeout(() => {
      const p = payments.get(id);
      if (p && p.status === "PENDING") p.status = "SUCCESS";
    }, 9000);
  } else if (outcome === "stuck") {
    setTimeout(() => {
      const p = payments.get(id);
      if (p && p.status === "PENDING") p.status = "SUCCESS";
    }, 25000);
  }
  // "bank" : confirmé via polling après 9 s aussi (virement reçu)
  if (outcome === "bank") {
    setTimeout(() => {
      const p = payments.get(id);
      if (p && p.status === "PENDING") p.status = "SUCCESS";
    }, 9000);
  }
}

const dec = (n) => Number(n).toFixed(2);

// ---------- Serveur ----------

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method.toUpperCase();

  const rawChunks = [];
  for await (const chunk of req) rawChunks.push(chunk);
  const rawBody = Buffer.concat(rawChunks).toString("utf8");
  let body = {};
  try {
    body = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    body = {};
  }

  const send = (status, payload) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload));
  };
  const authed = () => Boolean((req.headers.authorization ?? "").startsWith("Bearer "));
  const idemKey = req.headers["idempotency-key"] ?? null;

  // ----- Pays (public) -----
  if (method === "GET" && path === "/api/v1/countries") {
    return send(200, countries);
  }

  // ----- Réseaux (paginé) -----
  if (method === "GET" && path === "/api/v1/networks") {
    if (!authed()) return send(401, { success: false, error: { message: "Clé API manquante", code: "unauthorized" }, code: 401 });
    return send(200, { count: networks.length, next: null, previous: null, results: networks });
  }

  // ----- Softpay -----
  if (method === "POST" && path === "/api/v1/payments/softpay") {
    if (!authed()) return send(401, { success: false, error: { message: "Clé API manquante", code: "unauthorized" }, code: 401 });

    // Idempotence : même clé + même corps → réponse rejouée ; corps différent → 409
    if (idemKey) {
      const bodyHash = crypto.createHash("sha256").update(rawBody).digest("hex");
      const stored = idempotency.get(idemKey);
      if (stored) {
        if (stored.bodyHash !== bodyHash) {
          return send(409, { success: false, error: { message: "Idempotency-Key réutilisée avec un corps différent", code: "conflict" }, code: 409 });
        }
        return send(stored.status, stored.response);
      }
      // mémoire placée après validation réussie ci-dessous
      var pendingIdem = { key: idemKey, bodyHash };
    }

    const { amount, currency, country, customer, network, return_url } = body;
    if (!amount || !currency || !country || !customer || !network) {
      return send(400, { success: false, error: { message: "Champs requis manquants (amount, currency, country, customer, network)", code: "invalid" }, code: 400 });
    }
    if (!customer.email || !customer.first_name || !customer.last_name || !customer.phone) {
      return send(422, { success: false, error: { message: "Client invalide", code: "invalid_customer" }, code: 422 });
    }
    // Règle SasPay : return_url OBLIGATOIRE pour card/crypto
    if ((network === "card" || network === "crypto") && (!return_url || String(return_url).trim() === "")) {
      return send(422, { success: false, error: { message: "return_url manquant — obligatoire pour card/crypto", code: "return_url_missing" }, code: 422 });
    }
    const knownNetwork = network === "card" || network === "crypto" || networks.some((n) => n.code === network);
    if (!knownNetwork) {
      return send(422, { success: false, error: { message: `Réseau inconnu ou inactif : '${network}'.`, code: "invalid_method" }, code: 422 });
    }

    const id = crypto.randomUUID();
    const outcome = finalOutcomeFor(customer.phone);

    let response;
    if (network === "card" || network === "crypto") {
      // Redirection page hébergée imposée
      response = {
        message: "Checkout requis pour ce moyen de paiement",
        id,
        status: "PENDING",
        checkout_url: `http://127.0.0.1:${PORT}/hosted/${id}`,
      };
      payments.set(id, { id, reference: `TXN-${Date.now()}-${id.slice(0, 6)}`, amount: dec(amount), currency, status: "PENDING", createdAt: now(), phone: customer.phone, network, outcome: "redirect" });
      scheduleTransition(id, "success");
    } else if (outcome === "bank") {
      response = {
        message: "Bank transfer créé",
        id,
        status: "PENDING",
        checkout_url: "",
        data: {
          bank_transfer: {
            bank_name: "AllBank Nigeria",
            account_number: "0123456789",
            account_name: "Webgiverse / SasPay",
            amount_expected: dec(amount),
            currency,
            expires_at: new Date(now() + 3600_000).toISOString(),
            reference: `BTR-${id.slice(0, 8)}`,
          },
        },
      };
      payments.set(id, { id, reference: `TXN-${Date.now()}-${id.slice(0, 6)}`, amount: dec(amount), currency, status: "PENDING", createdAt: now(), phone: customer.phone, network, outcome: "bank" });
      scheduleTransition(id, "bank");
    } else {
      response = {
        message: "Payment pushed successfully",
        id,
        status: "PENDING",
        checkout_url: "",
        instructions: `Validez la demande USSD sur ${customer.phone} (mock).`,
      };
      payments.set(id, { id, reference: `TXN-${Date.now()}-${id.slice(0, 6)}`, amount: dec(amount), currency, status: "PENDING", createdAt: now(), phone: customer.phone, network, outcome });
      scheduleTransition(id, outcome);
    }

    if (pendingIdem) idempotency.set(pendingIdem.key, { bodyHash: pendingIdem.bodyHash, status: 201, response });
    return send(201, response);
  }

  // ----- Verify (revérification gateway) -----
  const verifyMatch = path.match(/^\/api\/v1\/payments\/([^/]+)\/verify$/);
  if (method === "GET" && verifyMatch) {
    if (!authed()) return send(401, { success: false, error: { message: "Clé API manquante", code: "unauthorized" }, code: 401 });
    const p = payments.get(verifyMatch[1]);
    if (!p) return send(404, { success: false, error: { message: "Transaction introuvable.", code: "not_found" }, code: 404 });
    return send(200, {
      message: "Payment transaction fetched successfully",
      id: p.id,
      reference: p.reference,
      status: p.status,
      requested_amount: p.amount,
      net_amount: p.amount,
      currency: p.currency,
      created_at: new Date(p.createdAt).toISOString(),
      updated_at: new Date(now()).toISOString(),
    });
  }

  // ----- Checkout sessions -----
  if (method === "POST" && path === "/api/v1/checkout-sessions") {
    if (!authed()) return send(401, { success: false, error: { message: "Clé API manquante", code: "unauthorized" }, code: 401 });
    const { amount, currency, customer_email, customer_name } = body;
    if (!amount || !currency || !customer_email || !customer_name) {
      return send(400, { success: false, error: { message: "Champs requis manquants (amount, currency, customer_email, customer_name)", code: "invalid" }, code: 400 });
    }
    const id = crypto.randomUUID();
    const slug = crypto.randomBytes(8).toString("base64url");
    const session = {
      id,
      slug,
      checkout_url: `http://127.0.0.1:${PORT}/checkout/${slug}`,
      amount: dec(amount),
      currency,
      status: "PENDING",
      transaction: null,
      paid_at: null,
      transactionId: null,
      transactionRef: null,
      createdAt: now(),
    };
    sessions.set(id, session);
    // La session devient PAID après 9 s avec une transaction SUCCESS rattachée
    setTimeout(() => {
      const paymentId = crypto.randomUUID();
      const ref = `TXN-${Date.now()}-${paymentId.slice(0, 6)}`;
      payments.set(paymentId, { id: paymentId, reference: ref, amount: dec(amount), currency, status: "SUCCESS", createdAt: now(), phone: "", network: "checkout", outcome: "checkout" });
      if (session.status === "PENDING") {
        session.status = "PAID";
        session.paid_at = new Date(now()).toISOString();
        session.transactionId = paymentId;
        session.transactionRef = ref;
      }
    }, 9000);
    return send(201, session);
  }

  const statusMatch = path.match(/^\/api\/v1\/checkout-sessions\/([^/]+)\/status$/);
  if (method === "GET" && statusMatch) {
    if (!authed()) return send(401, { success: false, error: { message: "Clé API manquante", code: "unauthorized" }, code: 401 });
    const s = sessions.get(statusMatch[1]);
    if (!s) return send(404, { success: false, error: { message: "Session introuvable.", code: "not_found" }, code: 404 });
    return send(200, {
      id: s.id,
      slug: s.slug,
      status: s.status,
      transaction_id: s.transactionId,
      transaction_status: s.transactionId ? "SUCCESS" : null,
      transaction_reference: s.transactionRef,
    });
  }

  // ----- Administration du mock -----
  if (path === "/_mock/payments") {
    return send(200, [...payments.values()].map((p) => ({ id: p.id, reference: p.reference, status: p.status, amount: p.amount, outcome: p.outcome })));
  }

  return send(404, { success: false, error: { message: `Route mock inconnue: ${method} ${path}`, code: "not_found" }, code: 404 });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[mock-saspay] en écoute sur http://127.0.0.1:${PORT} (base /api/v1)`);
});
