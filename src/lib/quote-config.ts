// ============================================================
// WEBGIVEVERSE — Configuration du simulateur de devis (/devis)
// ------------------------------------------------------------
// Module PARTAGÉ client + serveur (aucun import Prisma ici) :
// le navigateur l'utilise pour l'aperçu temps réel, la route
// /api/quotes pour RECALCULER l'estimation côté serveur (les
// montants envoyés par le client ne sont jamais cru).
// Un seul endroit à modifier pour changer un prix.
// ============================================================

export interface QuotePole {
  id: string;
  label: string;
  description: string;
  /** Base estimative en FCFA. */
  base: number;
  /** Slug de la fiche /services correspondante (pré-sélection ?service=slug). */
  serviceSlug: string;
}

export interface QuoteOption {
  id: string;
  label: string;
  /** Supplément fixe en FCFA. */
  price: number;
  description: string;
}

export interface QuoteUrgency {
  id: string;
  label: string;
  hint: string;
  /** Multiplicateur appliqué au sous-total (1, 1.2, 1.35). */
  multiplier: number;
  delayLabel: string;
}

// ---------- Étape 1 : pôles (sélection multiple) ----------

export const QUOTE_POLES: QuotePole[] = [
  {
    id: "dev-web-saas",
    label: "Développement Web & SaaS",
    description: "Site vitrine premium, application web ou plateforme SaaS Next.js complète.",
    base: 350_000,
    serviceSlug: "developpement-web-saas",
  },
  {
    id: "automatisation-ia",
    label: "Automatisation IA & Workflows (n8n / Make)",
    description: "Workflows qui connectent vos outils et éliminent les tâches répétitives.",
    base: 200_000,
    serviceSlug: "automatisation-ia",
  },
  {
    id: "assistant-ia",
    label: "Assistant Virtuel & Chatbot IA (WhatsApp / Web / Groq)",
    description: "Agent conversationnel entraîné sur votre activité, disponible 24h/24.",
    base: 150_000,
    serviceSlug: "assistants-virtuels-ia",
  },
  {
    id: "audit-securite",
    label: "Audit & Sécurité Web",
    description: "Diagnostic complet : performance, vulnérabilités, conformité, plan d'action.",
    base: 180_000,
    serviceSlug: "securite-web",
  },
];

// ---------- Étape 2 : options complémentaires ----------

export const QUOTE_OPTIONS: QuoteOption[] = [
  {
    id: "saspay",
    label: "Intégration paiement Mobile Money & Carte (SasPay)",
    price: 100_000,
    description: "MTN, Moov, Celtiis, carte bancaire et crypto — webhook sécurisé inclus.",
  },
  {
    id: "rag",
    label: "Base de connaissances IA sur vos documents (RAG PDF / FAQ)",
    price: 80_000,
    description: "L'assistant répond à partir de vos PDF, fiches produits et FAQ.",
  },
  {
    id: "admin-dashboard",
    label: "Tableau de bord & Espace Administration sur mesure",
    price: 120_000,
    description: "Suivi temps réel, gestion des utilisateurs, exports et statistiques.",
  },
  {
    id: "ui-ux",
    label: "Design UI/UX complet & Identité visuelle",
    price: 75_000,
    description: "Design system dédié, maquettes haute fidélité et charte graphique.",
  },
  {
    id: "api-crm",
    label: "Connexion API / CRM / WhatsApp Business",
    price: 65_000,
    description: "Synchronisation bidirectionnelle avec vos outils métier existants.",
  },
];

// ---------- Étape 3 : délai & urgence ----------

export const QUOTE_URGENCIES: QuoteUrgency[] = [
  {
    id: "standard",
    label: "Standard",
    hint: "2 à 4 semaines",
    multiplier: 1,
    delayLabel: "2 à 4 semaines",
  },
  {
    id: "accelere",
    label: "Accéléré",
    hint: "1 à 2 semaines",
    multiplier: 1.2,
    delayLabel: "1 à 2 semaines",
  },
  {
    id: "urgent",
    label: "Urgent / Prioritaire",
    hint: "Moins de 7 jours",
    multiplier: 1.35,
    delayLabel: "Moins de 7 jours",
  },
];

// ---------- Devises d'affichage ----------

export type QuoteCurrency = "FCFA" | "USD" | "EUR";

/** Arrimage officiel du franc CFA (XOF) à l'euro. */
export const FCFA_PER_EUR = 655.957;
/** Taux indicatif FCFA → USD, ajustable sans impact sur le prix FCFA. */
export const FCFA_PER_USD = 600;

export const CURRENCY_LABELS: Record<QuoteCurrency, string> = {
  FCFA: "FCFA (XOF)",
  USD: "USD ($)",
  EUR: "EUR (€)",
};

/** Convertit un montant FCFA vers la devise d'affichage. */
export function convertFromFcfa(amountFcfa: number, currency: QuoteCurrency): number {
  if (currency === "USD") return Math.round(amountFcfa / FCFA_PER_USD);
  if (currency === "EUR") return Math.round(amountFcfa / FCFA_PER_EUR);
  return amountFcfa;
}

// ---------- Calcul canonique de l'estimation ----------

const ROUND_STEP = 25_000;
/** Marge haute du devis définitif (la fourchette basse = configuration exacte). */
const MAX_SPREAD = 1.28;

function roundStep(value: number, direction: "floor" | "ceil"): number {
  const base = value / ROUND_STEP;
  const rounded = direction === "floor" ? Math.floor(base) : Math.ceil(base);
  return Math.max(ROUND_STEP, Math.round(rounded * ROUND_STEP));
}

export interface QuoteEstimation {
  /** Somme des bases des pôles sélectionnés (FCFA). */
  base: number;
  /** Somme des options (FCFA). */
  optionsTotal: number;
  /** Fourchette basse, urgence incluse (FCFA). */
  estMin: number;
  /** Fourchette haute, marge d'ajustement + urgence (FCFA). */
  estMax: number;
  /** Délai de livraison estimé. */
  delayLabel: string;
  /** Palier d'urgence appliqué. */
  urgency: QuoteUrgency;
  /** Pôles et options réellement retenus (ids inconnus ignorés). */
  poles: QuotePole[];
  options: QuoteOption[];
}

/**
 * Calcule l'estimation à partir des ids sélectionnés — la même fonction est
 * utilisée par le client (aperçu) et par la route /api/quotes (source de
 * vérité). Les ids inconnus sont silencieusement ignorés.
 */
export function computeQuoteFcfa(
  poleIds: string[],
  optionIds: string[],
  urgencyId: string
): QuoteEstimation {
  const poles = QUOTE_POLES.filter((p) => poleIds.includes(p.id));
  const options = QUOTE_OPTIONS.filter((o) => optionIds.includes(o.id));
  const urgency = QUOTE_URGENCIES.find((u) => u.id === urgencyId) ?? QUOTE_URGENCIES[0];

  const base = poles.reduce((sum, p) => sum + p.base, 0);
  const optionsTotal = options.reduce((sum, o) => sum + o.price, 0);
  const subtotal = base + optionsTotal;
  const estMin = roundStep(subtotal * urgency.multiplier, "floor");
  const estMax = roundStep(subtotal * urgency.multiplier * MAX_SPREAD, "ceil");

  return {
    base,
    optionsTotal,
    estMin,
    estMax,
    delayLabel: urgency.delayLabel,
    urgency,
    poles,
    options,
  };
}

// ---------- Références de devis ----------

/** Génère une référence de devis ex. DEV-2026-4821 (année courante + 4 chiffres). */
export function buildQuoteReference(): string {
  const year = new Date().getFullYear();
  const serial = Math.floor(1000 + Math.random() * 9000);
  return `DEV-${year}-${serial}`;
}
