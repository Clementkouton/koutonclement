"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconCode,
  IconCopy,
  IconCreditCard,
  IconDatabase,
  IconBrandWhatsapp,
  IconBolt,
  IconLayoutDashboard,
  IconLoader2,
  IconPalette,
  IconPlug,
  IconReceipt,
  IconRobot,
  IconRocket,
  IconPrinter,
  IconSettingsAutomation,
  IconShieldCheck,
} from "@tabler/icons-react";
import { OWNER } from "@/lib/content";
import { BrandWord } from "@/components/brand-logo";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/utils";
import {
  computeQuoteFcfa,
  convertFromFcfa,
  CURRENCY_LABELS,
  QUOTE_OPTIONS,
  QUOTE_POLES,
  QUOTE_URGENCIES,
  type QuoteCurrency,
} from "@/lib/quote-config";

interface SimulatorResult {
  reference: string;
  estMin: number;
  estMax: number;
  delayLabel: string;
  currency: QuoteCurrency;
  poles: string[];
  options: string[];
  urgencyLabel: string;
}

interface DevisSimulatorProps {
  /** Slug de service pré-sélectionné (lien /devis?service=slug depuis /services). */
  preselectedService?: string;
}

const POLE_ICONS: Record<string, React.ComponentType<{ size?: number; stroke?: number; className?: string }>> = {
  "dev-web-saas": IconCode,
  "automatisation-ia": IconSettingsAutomation,
  "assistant-ia": IconRobot,
  "audit-securite": IconShieldCheck,
};

const OPTION_ICONS: Record<string, React.ComponentType<{ size?: number; stroke?: number }>> = {
  saspay: IconCreditCard,
  rag: IconDatabase,
  "admin-dashboard": IconLayoutDashboard,
  "ui-ux": IconPalette,
  "api-crm": IconPlug,
};

const URGENCY_ICONS: Record<string, React.ComponentType<{ size?: number; stroke?: number }>> = {
  standard: IconClock,
  accelere: IconRocket,
  urgent: IconBolt,
};

const STEPS = [
  { id: 1, label: "Pôle du projet" },
  { id: 2, label: "Fonctionnalités" },
  { id: 3, label: "Délai & urgence" },
  { id: 4, label: "Coordonnées" },
];

const CURRENCIES: QuoteCurrency[] = ["FCFA", "USD", "EUR"];

/**
 * Simulateur de devis /devis — configurateur en 4 étapes (colonne gauche) et
 * récapitulatif sticky avec estimation temps réel (colonne droite). L'estimation
 * est recalculée côté serveur à la soumission ; l'écran de confirmation affiche
 * la référence DEV-2026-XXXX, un résumé imprimable et un lien WhatsApp pré-rempli.
 */
export function DevisSimulator({ preselectedService }: DevisSimulatorProps) {
  const preselectedPole = preselectedService
    ? QUOTE_POLES.find((p) => p.serviceSlug === preselectedService)
    : undefined;

  const [step, setStep] = useState(1);
  const [poleIds, setPoleIds] = useState<Set<string>>(
    () => new Set(preselectedPole ? [preselectedPole.id] : [])
  );
  const [optionIds, setOptionIds] = useState<Set<string>>(() => new Set());
  const [urgencyId, setUrgencyId] = useState("standard");
  const [currency, setCurrency] = useState<QuoteCurrency>("FCFA");
  const [form, setForm] = useState({ name: "", company: "", email: "", whatsapp: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SimulatorResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const estimation = useMemo(
    () => computeQuoteFcfa([...poleIds], [...optionIds], urgencyId),
    [poleIds, optionIds, urgencyId]
  );

  const range = `${formatMoney(convertFromFcfa(estimation.estMin, currency), currency)} – ${formatMoney(
    convertFromFcfa(estimation.estMax, currency),
    currency
  )}`;
  const equivalents = CURRENCIES.filter((c) => c !== currency)
    .map((c) => `≈ ${formatMoney(convertFromFcfa(estimation.estMin, c), c)}`)
    .join(" · ");

  const toggle = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const goNext = () => {
    if (step === 1 && poleIds.size === 0) {
      toast.error("Sélectionnez au moins un pôle de projet");
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const submitForm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "simulator",
          ...form,
          poles: [...poleIds],
          options: [...optionIds],
          urgency: urgencyId,
          currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur d'envoi");
      toast.success("Demande de devis envoyée !", { description: `Référence ${data.reference}` });
      setResult(data as SimulatorResult);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
    } finally {
      setSubmitting(false);
    }
  };

  /** Bouton principal (colonne droite) : saute aux coordonnées ou soumet. */
  const mainSubmit = () => {
    if (result) return;
    if (step < 4) {
      if (poleIds.size === 0) {
        toast.error("Sélectionnez au moins un pôle de projet");
        setStep(1);
        return;
      }
      setStep(4);
      toast.info("Complétez vos coordonnées, puis validez votre demande");
      return;
    }
    formRef.current?.requestSubmit();
  };

  const copyReference = async (reference: string) => {
    try {
      await navigator.clipboard.writeText(reference);
      toast.success("Référence copiée dans le presse-papiers");
    } catch {
      toast.error("Copie impossible — sélectionnez la référence manuellement");
    }
  };

  const whatsappHref = result
    ? `${OWNER.whatsappLink}?text=${encodeURIComponent(
        `Bonjour Clément Labs ! Je viens de soumettre une demande de devis (${result.reference}) — estimation ${formatMoney(
          convertFromFcfa(result.estMin, result.currency),
          result.currency
        )} à ${formatMoney(convertFromFcfa(result.estMax, result.currency), result.currency)}, délai ${result.delayLabel}. Je souhaite en discuter.`
      )}`
    : OWNER.whatsappLink;

  const inputClass =
    "w-full rounded-xl border border-line bg-night px-4 py-3 text-sm text-paper placeholder:text-mist/60 transition-colors focus:border-flame/60 focus:outline-none";

  // ---------------- Écran de confirmation ----------------
  if (result) {
    return (
      <motion.div
        id="devis-confirmation"
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="print-area devis-print mx-auto mt-10 max-w-2xl rounded-3xl border border-green-500/25 bg-panel p-8 shadow-2xl shadow-green-500/5 sm:p-10"
      >
        {/* En-tête officiel Clément Labs — inclus dans le PDF imprimé */}
        <div className="border-b border-line pb-6 text-center">
          <BrandWord className="text-2xl" />
          <p className="mt-1.5 text-xs font-medium uppercase tracking-wider text-mist">
            Ingénierie Logicielle, Automatisation IA &amp; Assistants Virtuels
          </p>
          <div className="mt-4 space-y-0.5 text-[11px] leading-relaxed text-mist">
            <p>
              <span className="font-semibold text-paper">Fondateur :</span> Clément Kouton — Ingénieur Génie Logiciel (Master 2 IFRI)
            </p>
            <p>Site web : https://webgiverse.vercel.app · {OWNER.email} · WhatsApp : {OWNER.whatsapp}</p>
            <p>Abomey-Calavi / Cotonou, Bénin</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center text-center">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 14 }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-400"
          >
            <IconCheck size={32} stroke={2.4} />
          </motion.span>
          <h2 className="mt-5 font-display text-2xl font-bold text-paper sm:text-3xl">
            Votre demande est enregistrée&nbsp;!
          </h2>
          <p className="mt-2 text-sm text-mist">
            Votre devis détaillé arrive sous 24h ouvrées à l&apos;adresse{" "}
            <span className="font-medium text-paper">{form.email}</span>.
          </p>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-flame/30 bg-flame/10 px-6 py-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-mist">
                Référence de votre devis
              </p>
              <p className="font-mono text-2xl font-bold tracking-wide text-flame">{result.reference}</p>
            </div>
            <button
              onClick={() => void copyReference(result.reference)}
              className="rounded-lg p-2 text-mist transition-colors hover:text-flame"
              aria-label="Copier la référence"
            >
              <IconCopy size={16} stroke={1.8} />
            </button>
          </div>
        </div>

        {/* Résumé imprimable */}
        <dl className="mt-8 space-y-3 rounded-2xl border border-line bg-night p-6 text-sm">
          <div className="flex flex-wrap gap-2">
            {result.poles.map((label) => (
              <span key={label} className="rounded-full bg-flame/10 px-3 py-1 text-xs font-medium text-flame">
                {label}
              </span>
            ))}
            {result.options.map((label) => (
              <span key={label} className="rounded-full border border-line bg-panel px-3 py-1 text-xs text-paper">
                {label}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-line pt-3">
            <dt className="text-mist">Urgence</dt>
            <dd className="font-medium text-paper">{result.urgencyLabel}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-mist">Fourchette estimative</dt>
            <dd className="font-display font-bold text-flame">
              {formatMoney(convertFromFcfa(result.estMin, result.currency), result.currency)} –{" "}
              {formatMoney(convertFromFcfa(result.estMax, result.currency), result.currency)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-mist">Délai estimé</dt>
            <dd className="font-medium text-paper">{result.delayLabel}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-mist">Règlement</dt>
            <dd className="text-right font-medium text-paper">
              SasPay — Mobile Money, carte bancaire ou virement
            </dd>
          </div>
        </dl>

        {/* Pied de page officiel du document imprimé */}
        <div className="mt-8 border-t border-line pt-4 text-[10px] leading-relaxed text-mist">
          <p>
            <span className="font-semibold text-paper">Validité :</span> ce devis est valable 30 jours à compter de sa date
            d&apos;émission ; montants estimatifs susceptibles d&apos;ajustement après cadrage détaillé.
          </p>
          <p>
            <span className="font-semibold text-paper">Règlement :</span> via SasPay — Mobile Money (MTN, Moov, Celtiis),
            carte bancaire ou virement ; facture automatique disponible dans l&apos;espace client.
          </p>
          <p>
            Clément Labs · Clément Kouton · {OWNER.email} · WhatsApp {OWNER.whatsapp} · https://webgiverse.vercel.app
          </p>
        </div>

        <div className="no-print mt-8 grid gap-3 sm:grid-cols-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-green-500/40 bg-green-500/15 px-5 py-3 text-sm font-semibold text-green-400 transition-colors hover:bg-green-500/25"
          >
            <IconBrandWhatsapp size={17} stroke={1.8} />
            Discuter directement sur WhatsApp
          </a>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-panel px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
          >
            <IconPrinter size={17} stroke={1.8} />
            Imprimer / Enregistrer en PDF
          </button>
        </div>
        <div className="no-print mt-4 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-mist transition-colors hover:text-flame">
            <IconArrowLeft size={15} stroke={2} />
            Retour à l&apos;accueil
          </Link>
        </div>
      </motion.div>
    );
  }

  // ---------------- Simulateur 2 colonnes ----------------
  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1.55fr_1fr] lg:items-start">
      {/* ---------- Colonne gauche : configurateur 4 étapes ---------- */}
      <section className="rounded-3xl border border-line bg-panel p-6 sm:p-8" aria-label="Configurateur de projet">
        {/* Stepper */}
        <ol className="flex items-center gap-2 sm:gap-3">
          {STEPS.map((s, i) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <li key={s.id} className="flex flex-1 items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  disabled={s.id > step}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold transition-colors",
                    done && "border-flame bg-flame text-night",
                    current && "border-flame bg-flame/15 text-flame",
                    !done && !current && "border-line bg-night text-mist",
                    s.id < step && "cursor-pointer"
                  )}
                  aria-label={`Étape ${s.id} : ${s.label}`}
                  aria-current={current ? "step" : undefined}
                >
                  {done ? <IconCheck size={14} stroke={2.6} /> : String(s.id).padStart(2, "0")}
                </button>
                <span
                  className={cn(
                    "hidden whitespace-nowrap text-xs font-medium lg:block",
                    current ? "text-paper" : "text-mist"
                  )}
                >
                  {s.label}
                </span>
                {i < STEPS.length - 1 && <span className="h-px flex-1 bg-line" aria-hidden />}
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
            className="mt-8"
          >
            {/* ----- Étape 1 : pôles (sélection multiple) ----- */}
            {step === 1 && (
              <div>
                <h2 className="font-display text-lg font-bold text-paper">Quel(s) pôle(s) concerne votre projet&nbsp;?</h2>
                <p className="mt-1 text-sm text-mist">
                  Sélection multiple possible — chaque pôle ajoute sa base estimative au calcul.
                  {preselectedPole && (
                    <span className="ml-1 font-medium text-flame">
                      Service pré-sélectionné depuis « {preselectedPole.label} ».
                    </span>
                  )}
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {QUOTE_POLES.map((pole) => {
                    const Icon = POLE_ICONS[pole.id] ?? IconCode;
                    const selected = poleIds.has(pole.id);
                    return (
                      <button
                        key={pole.id}
                        type="button"
                        onClick={() => toggle(setPoleIds, pole.id)}
                        aria-pressed={selected}
                        className={cn(
                          "relative flex flex-col rounded-2xl border p-5 text-left transition-all",
                          selected
                            ? "border-flame bg-flame/10 shadow-lg shadow-flame/10"
                            : "border-line bg-night hover:border-flame/40"
                        )}
                      >
                        {selected && (
                          <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-flame text-night">
                            <IconCheck size={12} stroke={3} />
                          </span>
                        )}
                        <span
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-xl border",
                            selected ? "border-flame/40 bg-flame/15 text-flame" : "border-line bg-panel text-mist"
                          )}
                        >
                          <Icon size={20} stroke={1.8} />
                        </span>
                        <span className="mt-3 pr-6 text-sm font-semibold leading-snug text-paper">{pole.label}</span>
                        <span className="mt-1.5 text-xs leading-relaxed text-mist">{pole.description}</span>
                        <span className="mt-3 font-mono text-xs font-semibold text-flame">
                          Base estimative : {pole.base.toLocaleString("fr-FR").replace(/,/g, " ")} FCFA
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ----- Étape 2 : options complémentaires ----- */}
            {step === 2 && (
              <div>
                <h2 className="font-display text-lg font-bold text-paper">Fonctionnalités &amp; options complémentaires</h2>
                <p className="mt-1 text-sm text-mist">
                  Cochez ce dont vous avez besoin — l&apos;estimation se met à jour en temps réel.
                </p>
                <div className="mt-6 space-y-3">
                  {QUOTE_OPTIONS.map((option) => {
                    const Icon = OPTION_ICONS[option.id] ?? IconPlug;
                    const selected = optionIds.has(option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => toggle(setOptionIds, option.id)}
                        aria-pressed={selected}
                        className={cn(
                          "flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all sm:p-5",
                          selected ? "border-flame bg-flame/10" : "border-line bg-night hover:border-flame/40"
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                            selected ? "border-flame bg-flame text-night" : "border-line bg-panel"
                          )}
                        >
                          {selected && <IconCheck size={12} stroke={3} />}
                        </span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-panel text-mist">
                          <Icon size={17} stroke={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug text-paper">{option.label}</span>
                          <span className="mt-1 block text-xs leading-relaxed text-mist">{option.description}</span>
                        </span>
                        <span className="shrink-0 font-mono text-xs font-semibold text-flame">
                          +{option.price.toLocaleString("fr-FR").replace(/,/g, " ")} FCFA
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ----- Étape 3 : délai & urgence ----- */}
            {step === 3 && (
              <div>
                <h2 className="font-display text-lg font-bold text-paper">Délai &amp; urgence souhaités</h2>
                <p className="mt-1 text-sm text-mist">
                  Un délai resserré mobilise davantage de ressources : le multiplicateur s&apos;applique à l&apos;estimation.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {QUOTE_URGENCIES.map((urgency) => {
                    const Icon = URGENCY_ICONS[urgency.id] ?? IconClock;
                    const selected = urgencyId === urgency.id;
                    return (
                      <button
                        key={urgency.id}
                        type="button"
                        onClick={() => setUrgencyId(urgency.id)}
                        aria-pressed={selected}
                        className={cn(
                          "flex flex-col items-center rounded-2xl border p-6 text-center transition-all",
                          selected ? "border-flame bg-flame/10 shadow-lg shadow-flame/10" : "border-line bg-night hover:border-flame/40"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-xl border",
                            selected ? "border-flame/40 bg-flame/15 text-flame" : "border-line bg-panel text-mist"
                          )}
                        >
                          <Icon size={21} stroke={1.8} />
                        </span>
                        <span className="mt-3 text-sm font-semibold text-paper">{urgency.label}</span>
                        <span className="mt-1 text-xs text-mist">{urgency.hint}</span>
                        <span
                          className={cn(
                            "mt-3 rounded-full px-3 py-1 font-mono text-[11px] font-bold",
                            selected ? "bg-flame text-night" : "bg-panel text-mist"
                          )}
                        >
                          {urgency.multiplier === 1 ? "×1" : `+${Math.round((urgency.multiplier - 1) * 100)} %`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ----- Étape 4 : coordonnées ----- */}
            {step === 4 && (
              <form
                ref={formRef}
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitForm();
                }}
                className="space-y-5"
              >
                <h2 className="font-display text-lg font-bold text-paper">Vos coordonnées &amp; cahier des charges</h2>
                <p className="text-sm text-mist">Ces informations permettent d&apos;envoyer le devis détaillé sous 24h.</p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="devis-name" className="mb-2 block text-sm font-medium text-paper">
                      Nom complet / Entreprise <span className="text-flame">*</span>
                    </label>
                    <input
                      id="devis-name"
                      required
                      minLength={2}
                      value={form.name}
                      onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex. : Awa Bello — Boutique Awa"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="devis-email" className="mb-2 block text-sm font-medium text-paper">
                      E-mail professionnel <span className="text-flame">*</span>
                    </label>
                    <input
                      id="devis-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="vous@entreprise.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="devis-whatsapp" className="mb-2 block text-sm font-medium text-paper">
                      Numéro WhatsApp <span className="text-flame">*</span>
                    </label>
                    <input
                      id="devis-whatsapp"
                      required
                      pattern="\+?[0-9][0-9\s.\-]{7,20}"
                      title="Format international attendu, ex. +229 01 97 45 12 88"
                      value={form.whatsapp}
                      onChange={(e) => setForm((prev) => ({ ...prev, whatsapp: e.target.value }))}
                      placeholder="+229 01 97 45 12 88"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="devis-currency" className="mb-2 block text-sm font-medium text-paper">
                      Devise d&apos;affichage
                    </label>
                    <select
                      id="devis-currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as QuoteCurrency)}
                      className={inputClass}
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {CURRENCY_LABELS[c]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="devis-message" className="mb-2 block text-sm font-medium text-paper">
                    Description détaillée du besoin <span className="text-flame">*</span>
                  </label>
                  <textarea
                    id="devis-message"
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Ex. : Je gère une boutique de pagnes à Cotonou. Je vends via WhatsApp et je veux un catalogue en ligne avec paiement Mobile Money et un bot qui répond aux questions de livraison…"
                    className={cn(inputClass, "resize-none")}
                  />
                </div>
                {/* Bouton de secours accessible au clavier — le bouton principal
                    reste dans la carte récapitulative à droite. */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-flame py-3.5 font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.02] disabled:opacity-60 sm:hidden"
                >
                  {submitting ? <IconLoader2 size={18} className="animate-spin" /> : <IconCheck size={18} stroke={2} />}
                  {submitting ? "Envoi en cours…" : "Recevoir mon devis officiel"}
                </button>
              </form>
            )}

            {/* ----- Navigation entre étapes ----- */}
            {step < 4 && (
              <div className="mt-8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  disabled={step === 1}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border border-line bg-panel px-5 py-2.5 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame",
                    step === 1 && "pointer-events-none opacity-40"
                  )}
                >
                  <IconArrowLeft size={15} stroke={2} />
                  Retour
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03]"
                >
                  Continuer
                  <IconArrowRight size={15} stroke={2} />
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ---------- Colonne droite : récapitulatif sticky ---------- */}
      <aside className="lg:sticky lg:top-24" aria-label="Récapitulatif et estimation">
        <div className="rounded-3xl border border-flame/25 bg-panel p-6 sm:p-7">
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-paper">
            <IconReceipt size={20} stroke={1.8} className="text-flame" />
            Récapitulatif &amp; estimation
          </h2>

          {/* Sélections */}
          <div className="mt-5 flex flex-wrap gap-2">
            {estimation.poles.length === 0 && (
              <p className="text-sm text-mist">
                Sélectionnez au moins un pôle pour voir votre estimation en temps réel.
              </p>
            )}
            {estimation.poles.map((pole) => (
              <span
                key={pole.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-flame/10 px-3 py-1.5 text-xs font-medium text-flame"
              >
                {pole.label}
                <button
                  type="button"
                  onClick={() => toggle(setPoleIds, pole.id)}
                  className="rounded-full transition-opacity hover:opacity-60"
                  aria-label={`Retirer ${pole.label}`}
                >
                  ×
                </button>
              </span>
            ))}
            {estimation.options.map((option) => (
              <span
                key={option.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1.5 text-xs text-paper"
              >
                {option.label}
                <button
                  type="button"
                  onClick={() => toggle(setOptionIds, option.id)}
                  className="transition-opacity hover:opacity-60"
                  aria-label={`Retirer ${option.label}`}
                >
                  ×
                </button>
              </span>
            ))}
            {estimation.urgency.multiplier > 1 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1.5 text-xs text-paper">
                <IconBolt size={12} stroke={2} className="text-flame" />
                {estimation.urgency.label} ({`+${Math.round((estimation.urgency.multiplier - 1) * 100)} %`})
              </span>
            )}
          </div>

          {/* Fourchette animée */}
          <div className="mt-6 rounded-2xl border border-line bg-night p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-mist">Fourchette estimative</p>
            <AnimatePresence mode="popLayout">
              <motion.p
                key={range}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="mt-2 font-display text-xl font-bold text-flame sm:text-2xl"
              >
                {estimation.poles.length > 0 ? range : "—"}
              </motion.p>
            </AnimatePresence>
            {estimation.poles.length > 0 && (
              <>
                <p className="mt-1.5 text-xs text-mist">{equivalents} — taux indicatifs</p>
                <p className="mt-3 flex items-center gap-2 text-sm text-paper">
                  <IconClock size={15} stroke={1.8} className="text-flame" />
                  Délai estimé : <span className="font-semibold">{estimation.delayLabel}</span>
                </p>
              </>
            )}
          </div>

          {/* Mention rassurante */}
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-mist">
            <IconShieldCheck size={15} stroke={1.8} className="mt-0.5 shrink-0 text-flame" />
            Devis détaillé gratuit sous 24h • Paiement échelonné possible via Mobile Money (SasPay) ou Virement
          </p>

          {/* Bouton principal */}
          <button
            type="button"
            onClick={mainSubmit}
            disabled={submitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-flame py-3.5 font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {submitting ? <IconLoader2 size={18} className="animate-spin" /> : <IconArrowRight size={17} stroke={2.2} />}
            {submitting ? "Envoi en cours…" : "Recevoir mon devis officiel"}
          </button>
          <p className="mt-3 text-center text-[11px] text-mist">
            Sans engagement — l&apos;estimation est recalculée en direct selon vos choix.
          </p>
        </div>
      </aside>
    </div>
  );
}
