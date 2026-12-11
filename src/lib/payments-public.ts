// ============================================================
// WEBGIVEVERSE — Constantes de paiement SÛRES POUR LE NAVIGATEUR
// ------------------------------------------------------------
// Aucun import serveur (ni Prisma, ni db) : importable depuis un
// composant client. La source serveur (src/lib/payments.ts) ré-exporte
// ces mêmes valeurs — un seul endroit à modifier pour changer un prix.
// ============================================================

export type SasPayPlanType = "STARTER" | "AUTOMATION" | "SAAS_ON_DEMAND";
export type PaymentKind = "PLAN" | "CREDITS" | "INVOICE";

/** Crédits IA offerts par plan (octroyés à la confirmation du règlement SasPay). */
export const PLAN_CREDITS: Record<SasPayPlanType, number> = {
  STARTER: 2000,
  AUTOMATION: 10000,
  SAAS_ON_DEMAND: 50000,
};

/** Prix des plans en XOF (FCFA) — utilisés par le serveur uniquement. */
export const PLAN_PRICES: Record<SasPayPlanType, { amount: number; label: string; note: string }> = {
  STARTER: { amount: 150_000, label: "Pack Assistant IA Starter", note: "Paiement unique" },
  AUTOMATION: { amount: 350_000, label: "Pack Automatisation & Croissance", note: "Paiement unique" },
  SAAS_ON_DEMAND: {
    amount: 750_000,
    label: "Architecture SaaS & IA sur mesure",
    note: "Acompte de démarrage (montant minimum)",
  },
};

/** Packs de crédits IA rechargeables (montants XOF / FCFA). */
export const CREDIT_PACKS: { key: string; credits: number; amount: number; label: string }[] = [
  { key: "PACK_500", credits: 500, amount: 10_000, label: "Pack 500 crédits IA" },
  { key: "PACK_2000", credits: 2_000, amount: 35_000, label: "Pack 2 000 crédits IA" },
  { key: "PACK_10000", credits: 10_000, amount: 150_000, label: "Pack 10 000 crédits IA" },
];

/** Formate un montant XOF/FCFA sans dépendre de formatMoney (devise fixe). */
export function formatXof(amount: number): string {
  return `${amount.toLocaleString("fr-FR").replace(/,/g, " ")} FCFA`;
}
