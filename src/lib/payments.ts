// ============================================================
// WEBGIVEVERSE — Registre de paiement côté serveur
// ------------------------------------------------------------
// RÈGLE ABSOLUE : le montant n'est JAMAIS lu depuis le navigateur.
// Il est recalculé ici, soit depuis le registre (plans / packs de
// crédits), soit depuis la facture en base (Prisma/Neon).
// ============================================================

import { db } from "@/lib/db";
import { PLAN_CREDITS, PLAN_PRICES, CREDIT_PACKS, type SasPayPlanType, type PaymentKind } from "@/lib/payments-public";

// Constantes de prix partagées (client-sûres) — source unique : payments-public.ts
export { PLAN_CREDITS, PLAN_PRICES, CREDIT_PACKS };
export type { SasPayPlanType, PaymentKind };

/** Résolution strictement serveur d'un produit payé. */
export interface ResolvedProduct {
  amount: number;
  currency: string; // "XOF" (montants factures en "FCFA" convertis en XOF)
  label: string;
  credits?: number;
  planType?: SasPayPlanType;
}

export async function resolveProduct(
  kind: PaymentKind,
  productKey: string | undefined,
  invoiceId: string | undefined,
): Promise<ResolvedProduct | null> {
  if (kind === "PLAN") {
    if (!productKey || !(productKey in PLAN_PRICES)) return null;
    const planType = productKey as SasPayPlanType;
    const plan = PLAN_PRICES[planType];
    return { amount: plan.amount, currency: "XOF", label: plan.label, planType };
  }

  if (kind === "CREDITS") {
    const pack = CREDIT_PACKS.find((p) => p.key === productKey);
    if (!pack) return null;
    return {
      amount: pack.amount,
      currency: "XOF",
      label: `${pack.label} (${pack.credits.toLocaleString("fr-FR")} crédits)`,
      credits: pack.credits,
    };
  }

  if (kind === "INVOICE") {
    if (!invoiceId) return null;
    const invoice = await db.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return null;
    return {
      amount: invoice.amount,
      // Les factures Clément Labs sont libellées en FCFA = XOF.
      currency: invoice.currency === "FCFA" ? "XOF" : invoice.currency,
      label: `Facture ${invoice.number} — ${invoice.title}`,
    };
  }

  return null;
}

/** Vérifie qu'une facture appartient bien à l'utilisateur (ou est admin). */
export async function invoiceBelongsTo(invoiceId: string, userId: string): Promise<boolean> {
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId }, select: { userId: true } });
  return invoice?.userId === userId;
}

// ---------- Téléphones (E.164) ----------

const DIAL_CODES: Record<string, string> = {
  BJ: "229", CI: "225", SN: "221", TG: "228", BF: "226", ML: "223",
  NE: "227", GN: "224", CM: "237", NG: "234", GA: "241", TD: "235",
};

/**
 * Normalise un numéro au format E.164 international (+22997505050).
 * Accepte : "+229 97 50 50 50", "0022997505050", "97505050" (avec countryIso).
 * Renvoie null si le numéro est invalide (8 à 15 chiffres au total, E.164).
 */
export function normalizePhone(input: string, countryIso?: string): string | null {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
  if (!digits.startsWith("+")) {
    const dial = countryIso ? DIAL_CODES[countryIso.toUpperCase()] : undefined;
    if (!dial) return null;
    // Supprime le 0 local éventuel (ex. 0 97 50 50 50)
    const local = digits.startsWith("0") ? digits.slice(1) : digits;
    digits = `+${dial}${local}`;
  }
  if (!/^\+\d{8,15}$/.test(digits)) return null;
  return digits;
}

/** Décompose "+22997505050" → indicatif 229 + numéro local 97505050. */
export function splitPhone(e164: string): { dial: string; local: string } | null {
  const match = /^\+(\d{1,3})(\d{6,14})$/.exec(e164);
  if (!match) return null;
  return { dial: match[1], local: match[2] };
}

// ---------- Référentiel de secours (hors-ligne) ----------

/**
 * Instantané statique des pays/réseaux SasPay (XOF surtout) — utilisé
 * uniquement si l'API /countries/ + /networks/ est injoignable (dev hors
 * ligne). En production, le catalogue live fait foi.
 */
export const STATIC_COUNTRY_CATALOG: {
  iso: string;
  name: string;
  currency: string;
  networks: { code: string; name: string }[];
}[] = [
  {
    iso: "BJ", name: "Bénin", currency: "XOF",
    networks: [
      { code: "mtn_bj", name: "MTN MoMo" },
      { code: "moov_bj", name: "Moov Money" },
      { code: "celtiis_bj", name: "Celtiis Cash" },
    ],
  },
  {
    iso: "CI", name: "Côte d'Ivoire", currency: "XOF",
    networks: [
      { code: "orange_ci", name: "Orange Money" },
      { code: "mtn_ci", name: "MTN MoMo" },
      { code: "moov_ci", name: "Moov Money" },
      { code: "wave_ci", name: "Wave" },
    ],
  },
  {
    iso: "SN", name: "Sénégal", currency: "XOF",
    networks: [
      { code: "orange_sn", name: "Orange Money" },
      { code: "free_sn", name: "Free Money" },
      { code: "wizall_sn", name: "Wizall" },
    ],
  },
  {
    iso: "TG", name: "Togo", currency: "XOF",
    networks: [
      { code: "tmoney_tg", name: "T-Money" },
      { code: "flooz_tg", name: "Flooz" },
    ],
  },
  {
    iso: "BF", name: "Burkina Faso", currency: "XOF",
    networks: [
      { code: "orange_bf", name: "Orange Money" },
      { code: "moov_bf", name: "Moov Money" },
    ],
  },
  {
    iso: "ML", name: "Mali", currency: "XOF",
    networks: [
      { code: "orange_ml", name: "Orange Money" },
      { code: "moov_ml", name: "Moov Money" },
    ],
  },
];

/** URL publique de l'application (return_url SasPay). */
export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/**
 * URL de retour après page hébergée (carte / crypto / checkout).
 * ⚠️ Cette redirection ne JAMAIS valider un paiement : elle ne fait que
 * ramener l'utilisateur ; seule la confirmation serveur (webhook signé ou
 * revérification gateway) crédite le compte / passe la facture en PAID.
 */
export function returnUrlFor(kind: PaymentKind): string {
  const base = `${appUrl()}/dashboard/invoices?payment=callback`;
  return kind === "INVOICE" ? base : `${appUrl()}/dashboard/wallets?payment=callback`;
}

/** Référence interne unique, ex. "WGV-PAY-20261206-4f3a2b1c". */
export function newTransactionReference(): string {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const rand = Math.random().toString(16).slice(2, 10).padEnd(8, "0");
  return `WGV-PAY-${stamp}-${rand}`;
}
