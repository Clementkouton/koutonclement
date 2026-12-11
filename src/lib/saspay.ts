// ============================================================
// WEBGIVEVERSE — Client API SasPay typé (api.saspay.me/api/v1)
// ------------------------------------------------------------
// Auth      : Authorization: Bearer ${SASPAY_SECRET_KEY} (scope PAYIN/BOTH)
// Idempotence : header Idempotency-Key (UUID v4) sur /payments/softpay/,
//               /payments/{id}/retry/ — NON supporté sur /checkout-sessions/
// Enveloppe : succès { success, data, code } (ou corps plat selon l'endpoint) ;
//             erreur { success: false, error: { message, code } | { champ: [] } }
// Sources   : docs.saspay.me (softpay, checkout-create, checkout-status,
//             verify, countries, networks, webhooks, introduction)
// ============================================================

import crypto from "crypto";

const DEFAULT_BASE_URL = "https://api.saspay.me/api/v1";

/**
 * Base locale/sandbox/live configurable (env SASPAY_BASE_URL).
 * Le domaine de marque (https://saspay.me) est normalisé vers l'API
 * publique /api/v1 — les variables du projet restent donc identiques à
 * celles documentées (https://saspay.me), sans casser les appels réels.
 */
export const SASPAY_BASE_URL = (() => {
  const raw = (process.env.SASPAY_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  if (/^https:\/\/(www\.)?saspay\.me$/i.test(raw)) return `${raw}/api/v1`;
  return raw;
})();

/** Timeout par appel (la doc SasPay impose 15 s côté webhooks). */
const REQUEST_TIMEOUT_MS = 15_000;

/** Erreur typée renvoyée par le client — message + code stable testable. */
export class SasPayError extends Error {
  status: number;
  code?: string;
  fields?: Record<string, string[]>;

  constructor(message: string, status: number, code?: string, fields?: Record<string, string[]>) {
    super(message);
    this.name = "SasPayError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Clé d'idempotence UUID v4 (≤ 255 chars, exigence SasPay). */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

// ---------- Types du référentiel (pays & réseaux) ----------

export interface SasPayCountry {
  id: string;
  iso_code: string; // ex. "BJ"
  name: string; // ex. "Bénin"
  default_currency: string; // ex. "XOF"
}

export interface SasPayNetwork {
  id: string;
  country: string; // UUID du pays (filtrer côté client via /countries/)
  code: string; // ex. "mtn_bj"
  name: string; // ex. "MTN Mobile Money"
  is_active: boolean;
}

// ---------- Types Softpay ----------

export interface SasPayCustomer {
  email: string;
  first_name: string;
  last_name: string;
  /** E.164, ex. "+22997505050". */
  phone: string;
}

export type SasPayFeeChargeMode = "ADD_ON" | "DEDUCTED";

export interface SoftpayRequest {
  /** Montant en chaîne décimale, ex. "25000.00". */
  amount: string;
  currency: string; // ex. "XOF"
  country: string; // ISO2, ex. "BJ"
  customer: SasPayCustomer;
  network: string; // "mtn_bj", "moov_bj", "card", "crypto", …
  description?: string;
  metadata?: Record<string, string>;
  /** Obligatoire pour network = "card" | "crypto" (sinon 422). */
  return_url?: string;
  fee_charge_mode?: SasPayFeeChargeMode;
}

export type SasPayPaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | "EXPIRED";

/** Réponse 201 de /payments/softpay/ (corps plat documenté). */
export interface SoftpayResponse {
  message?: string;
  id: string;
  status: SasPayPaymentStatus;
  /** Si non vide → rediriger impérativement (Wave, Orange, cartes…). */
  checkout_url?: string;
  /** Instructions du push USSD à afficher à l'utilisateur. */
  instructions?: string;
  /** Compte virtuel (allbanks_ng uniquement). */
  data?: {
    bank_transfer?: {
      bank_name: string;
      account_number: string;
      account_name: string;
      amount_expected: string;
      currency: string;
      expires_at: string;
      reference: string;
    };
  };
}

/** Détail d'un paiement (GET /payments/{id}/ et /verify/). */
export interface SasPayPaymentDetail {
  message?: string;
  id: string;
  reference?: string;
  external_reference?: string | null;
  status: SasPayPaymentStatus;
  requested_amount?: string;
  net_amount?: string;
  currency?: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

// ---------- Types Checkout hébergé ----------

export interface CheckoutSessionRequest {
  amount: string;
  currency: string;
  customer_email: string;
  customer_name: string;
  description?: string;
  /** Présélectionne le pays sur la page de paiement. */
  country?: string;
  customer_phone?: string;
  /** Redirection 3 s après paiement RÉUSSI uniquement (jamais sur échec). */
  return_url?: string;
  metadata?: Record<string, string>;
  fee_charge_mode?: SasPayFeeChargeMode;
  expires_at?: string;
}

export interface CheckoutSessionResponse {
  id: string;
  slug: string;
  checkout_url: string;
  amount: string;
  currency: string;
  status: string;
  transaction: unknown | null;
  paid_at: string | null;
}

export interface CheckoutStatusResponse {
  id: string;
  slug: string;
  status: string; // "PENDING" | "PAID" | "EXPIRED"…
  transaction_id?: string | null;
  transaction_status?: string | null;
  transaction_reference?: string | null;
}

// ---------- Enveloppe & transport ----------

interface EnvelopeUnknown {
  success?: boolean;
  data?: unknown;
  code?: number | string;
  error?: unknown;
}

/**
 * Déroule l'enveloppe SasPay : { success, data, code } → data.
 * Certains endpoints répondent en corps plat (ex. softpay 201) — dans ce
 * cas le corps est renvoyé tel quel.
 */
function unwrapEnvelope<T>(body: unknown): T {
  if (body && typeof body === "object" && !Array.isArray(body)) {
    const b = body as EnvelopeUnknown;
    if ("data" in b && ("success" in b || "code" in b)) {
      return b.data as T;
    }
  }
  return body as T;
}

function parseErrorBody(body: unknown, status: number): SasPayError {
  if (body && typeof body === "object") {
    const b = body as EnvelopeUnknown;
    const err = b.error;
    if (err && typeof err === "object" && !Array.isArray(err)) {
      const e = err as { message?: unknown; code?: unknown };
      if (typeof e.message === "string") {
        return new SasPayError(e.message, status, typeof e.code === "string" ? e.code : undefined);
      }
      // Erreur de validation : { champ: ["message", …] }
      const fields: Record<string, string[]> = {};
      for (const [field, messages] of Object.entries(err as Record<string, unknown>)) {
        if (Array.isArray(messages)) {
          fields[field] = messages.map((m) => String(m));
        }
      }
      return new SasPayError("Requête SasPay invalide", status, undefined, fields);
    }
    if (typeof b.error === "string") {
      return new SasPayError(b.error, status);
    }
  }
  return new SasPayError(`Erreur SasPay HTTP ${status}`, status);
}

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  /** Clé d'idempotence (uniquement sur les endpoints qui la supportent). */
  idempotencyKey?: string;
  /** false → appel sans Authorization (endpoint public, ex. /countries/). */
  auth?: boolean;
}

async function saspayRequest<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, idempotencyKey, auth = true } = opts;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth) {
    const secret = process.env.SASPAY_SECRET_KEY;
    if (!secret) {
      throw new SasPayError("SASPAY_SECRET_KEY n'est pas configurée", 500, "saspay_not_configured");
    }
    headers["Authorization"] = `Bearer ${secret}`;
  }
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }

  let res: Response;
  try {
    res = await fetch(`${SASPAY_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new SasPayError("Délai dépassé en joignant SasPay — réessayez", 504, "timeout");
    }
    throw new SasPayError("Réseau indisponible en joignant SasPay", 502, "network_error");
  }

  let parsed: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    throw parsed ? parseErrorBody(parsed, res.status) : new SasPayError(`Erreur SasPay HTTP ${res.status}`, res.status);
  }

  return unwrapEnvelope<T>(parsed);
}

// ---------- Client ----------

export const saspay = {
  /** Clé configurée ? (routes + diagnostics) */
  isConfigured(): boolean {
    return Boolean(process.env.SASPAY_SECRET_KEY);
  },

  /** Catalogue public des pays (aucune authentification requise). */
  async getCountries(): Promise<SasPayCountry[]> {
    const data = await saspayRequest<SasPayCountry[] | { results?: SasPayCountry[] }>("/countries/", { auth: false });
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.results)) return data.results;
    return [];
  },

  /** Réseaux par pays — endpoint paginé sans filtre country : on parcourt les pages. */
  async getNetworks(): Promise<SasPayNetwork[]> {
    const networks: SasPayNetwork[] = [];
    for (let page = 1; page <= 5; page++) {
      const data = await saspayRequest<{ count?: number; next?: string | null; results?: SasPayNetwork[] }>(
        `/networks/?page=${page}&page_size=100`,
      );
      const results = Array.isArray(data.results) ? data.results : [];
      networks.push(...results);
      if (!data.next || results.length === 0) break;
    }
    return networks;
  },

  /**
   * Paiement direct Mobile Money / carte / crypto (push USSD ou redirection).
   * `idempotencyKey` OBLIGATOIRE — évite tout double débit sur retry réseau.
   */
  async createSoftpay(request: SoftpayRequest, idempotencyKey: string): Promise<SoftpayResponse> {
    return saspayRequest<SoftpayResponse>("/payments/softpay/", {
      method: "POST",
      body: request,
      idempotencyKey,
    });
  },

  /** Détail d'un paiement (statut mémorisé). */
  async getPayment(paymentId: string): Promise<SasPayPaymentDetail> {
    return saspayRequest<SasPayPaymentDetail>(`/payments/${encodeURIComponent(paymentId)}/`);
  },

  /**
   * Revérification avec le gateway — à utiliser uniquement sur un statut
   * PENDING (« jamais confiance dans un statut mémorisé »).
   */
  async verifyPayment(paymentId: string): Promise<SasPayPaymentDetail> {
    return saspayRequest<SasPayPaymentDetail>(`/payments/${encodeURIComponent(paymentId)}/verify/`);
  },

  /** Rejoue un paiement FAILED sans créer de nouvelle transaction SasPay. */
  async retryPayment(paymentId: string, idempotencyKey: string): Promise<SoftpayResponse> {
    return saspayRequest<SoftpayResponse>(`/payments/${encodeURIComponent(paymentId)}/retry/`, {
      method: "POST",
      body: {},
      idempotencyKey,
    });
  },

  /**
   * Session de checkout hébergée. ⚠️ Idempotency-Key NON supportée par
   * SasPay sur cet endpoint — la déduplication est faite côté Clément Labs.
   */
  async createCheckoutSession(request: CheckoutSessionRequest): Promise<CheckoutSessionResponse> {
    return saspayRequest<CheckoutSessionResponse>("/checkout-sessions/", { method: "POST", body: request });
  },

  /** Statut d'une session checkout (revérifie toujours côté gateway). */
  async getCheckoutStatus(sessionId: string): Promise<CheckoutStatusResponse> {
    return saspayRequest<CheckoutStatusResponse>(`/checkout-sessions/${encodeURIComponent(sessionId)}/status/`);
  },
};

/** Traduit les codes d'erreur SasPay connus en message utilisateur français. */
export function saspayUserMessage(err: unknown): string {
  if (err instanceof SasPayError) {
    switch (err.code) {
      case "invalid_method":
        return "Réseau indisponible ou inactif pour ce pays — choisissez un autre opérateur.";
      case "invalid_country":
        return "Pays non pris en charge pour le moment.";
      case "prepayment_otp_missing":
        return "Ce réseau exige un code USSD composé avant le paiement (ex. #144*82#). Réessayez avec un autre opérateur.";
      case "no_route_available":
      case "missing_method":
        return "Aucun moyen de paiement disponible pour cette combinaison — essayez un autre réseau ou la page de paiement hébergée.";
      case "insufficient_balance":
        return "Solde insuffisant sur le compte mobile money.";
      case "timeout":
        return "Le serveur de paiement met trop de temps à répondre. Vérifiez le statut avant de réessayer.";
      case "network_error":
        return "Connexion à SasPay impossible. Vérifiez votre réseau puis réessayez.";
      default:
        return err.message || "Le paiement n'a pas pu être initié — réessayez.";
    }
  }
  return "Le paiement n'a pas pu être initié — réessayez.";
}
