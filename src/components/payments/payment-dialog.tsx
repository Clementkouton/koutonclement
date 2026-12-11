"use client";

// ============================================================
// WEBGIVEVERSE — Dialogue de paiement SasPay (client)
// ------------------------------------------------------------
// Scénarios couverts :
//  1. Mobile Money direct (push USSD) → écran d'attente + polling 3 s
//     sur /api/payments/saspay/status/[reference]
//  2. Carte / crypto / page hébergée → redirection checkout_url
//  3. Facture (montant fixé par le serveur depuis la base)
//  4. Échec / expiration / annulation → message clair + bouton
//     « Réessayer avec un autre numéro ou moyen de paiement »
//     (nouvelle tentative = nouvelle Idempotency-Key, même facture)
// La confirmation n'est JAMAIS déduite d'une redirection : uniquement
// du statut renvoyé par la route serveur (webhook signé ou verify).
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconX,
  IconLoader2,
  IconDeviceMobile,
  IconCreditCard,
  IconCurrencyBitcoin,
  IconLink,
  IconShieldCheck,
  IconAlertTriangle,
  IconCheck,
  IconPhoneCall,
  IconArrowLeft,
  IconRefresh,
  IconBolt,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  PLAN_PRICES,
  CREDIT_PACKS,
  PLAN_CREDITS,
  formatXof,
  type SasPayPlanType,
} from "@/lib/payments-public";

// ---------- Types publics du composant ----------

export interface SasPayProduct {
  kind: "PLAN" | "CREDITS" | "INVOICE";
  productKey?: string;
  invoiceId?: string;
  title: string;
  amountLabel: string;
}

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  /** Produit imposé (facture, plan depuis /services) — null = choix interne. */
  product: SasPayProduct | null;
  /** Appelé après paiement réussi (le parent rafraîchit ses données). */
  onPaid?: () => void;
}

type Method = "mobile_money" | "card" | "crypto" | "checkout";
type Step = "product" | "method" | "mobile" | "waiting" | "redirect" | "success" | "failed";

interface CountryOption {
  iso: string;
  name: string;
  currency: string;
  networks: { code: string; name: string }[];
}

interface StatusResponse {
  reference: string;
  status: string;
  terminal: boolean;
  amount: number;
  currency: string;
  label: string | null;
  elapsedSeconds: number;
  failureReason: string | null;
  invoiceStatus: string | null;
  creditsGranted: number | null;
  instructions: string | null;
}

const METHODS: { id: Method; label: string; hint: string; icon: typeof IconDeviceMobile }[] = [
  { id: "mobile_money", label: "Mobile Money", hint: "MTN, Moov, Celtiis… push USSD direct", icon: IconDeviceMobile },
  { id: "card", label: "Carte bancaire", hint: "Visa / Mastercard — page sécurisée", icon: IconCreditCard },
  { id: "crypto", label: "Crypto", hint: "USDT / BTC — page sécurisée", icon: IconCurrencyBitcoin },
  { id: "checkout", label: "Page hébergée", hint: "Tous les moyens, multi-devises", icon: IconLink },
];

const POLL_INTERVAL_MS = 3000;
const POLL_MAX_TICKS = 100; // 5 minutes d'attente max avant message d'aide

export function PaymentDialog({ open, onClose, product, onPaid }: PaymentDialogProps) {
  const router = useRouter();

  const [step, setStep] = useState<Step>("method");
  const [selected, setSelected] = useState<SasPayProduct | null>(null);
  const [countries, setCountries] = useState<CountryOption[] | null>(null);
  const [catalogSource, setCatalogSource] = useState<string>("");
  const [countryIso, setCountryIso] = useState("BJ");
  const [network, setNetwork] = useState("");
  const [phone, setPhone] = useState("");
  // Détection du thème actif : le dialog est rendu sur la vitrine (hors
  // scope .dash) — couleurs littérales opaques pour une lisibilité totale.
  const [isLight, setIsLight] = useState(false);
  useEffect(() => {
    if (!open) return;
    setIsLight(document.documentElement.classList.contains("light"));
  }, [open]);
  const [submitting, setSubmitting] = useState(false);

  const [reference, setReference] = useState<string | null>(null);
  const [instructions, setInstructions] = useState<string | null>(null);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [pollTicks, setPollTicks] = useState(0);

  const pollingRef = useRef(false);

  // ---------- Réinitialisation à l'ouverture ----------
  useEffect(() => {
    if (open) {
      setStep(product ? "method" : "product");
      setSelected(product);
      setStatus(null);
      setReference(null);
      setInstructions(null);
      setRedirectUrl(null);
      setPollTicks(0);
      setSubmitting(false);
      pollingRef.current = false;
    }
  }, [open, product]);

  // ---------- Catalogue pays/réseaux ----------
  useEffect(() => {
    if (!open || countries) return;
    fetch("/api/payments/saspay/countries")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("catalogue indisponible"))))
      .then((data: { countries: CountryOption[]; source: string }) => {
        setCountries(data.countries);
        setCatalogSource(data.source);
      })
      .catch(() => {
        setCountries([]);
        setCatalogSource("indisponible");
      });
  }, [open, countries]);

  const country = useMemo(
    () => countries?.find((c) => c.iso === countryIso) ?? null,
    [countries, countryIso],
  );

  // ---------- Polling du statut (toutes les 3 s) ----------
  const poll = useCallback(
    async (ref: string) => {
      try {
        const res = await fetch(`/api/payments/saspay/status/${encodeURIComponent(ref)}`);
        if (!res.ok) return;
        const data = (await res.json()) as StatusResponse;
        if (!data.terminal) {
          setPollTicks((t) => t + 1);
          return;
        }
        pollingRef.current = false;
        setStatus(data);
        if (data.status === "SUCCESS") {
          setStep("success");
          onPaid?.();
          router.refresh();
        } else {
          setStep("failed");
        }
      } catch {
        // Erreur réseau ponctuelle : le prochain tick réessaie.
        setPollTicks((t) => t + 1);
      }
    },
    [onPaid, router],
  );

  useEffect(() => {
    if (step !== "waiting" || !reference) return;
    pollingRef.current = true;
    const id = window.setInterval(() => {
      if (pollingRef.current) void poll(reference);
    }, POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(id);
      pollingRef.current = false;
    };
  }, [step, reference, poll]);

  // ---------- Initiation ----------
  const initiate = async (method: Method) => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        kind: selected.kind,
        method,
        productKey: selected.productKey,
        invoiceId: selected.invoiceId,
      };
      if (method !== "checkout") {
        body.country = countryIso;
      }
      if (method === "mobile_money") body.network = network;
      if (method !== "checkout" || phone.trim() !== "") body.phone = phone;

      const res = await fetch("/api/payments/saspay/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Le paiement n'a pas pu être initié");

      if (data.status === "REDIRECT" && data.redirectUrl) {
        setReference(data.reference);
        setRedirectUrl(data.redirectUrl);
        setStep("redirect");
        window.location.href = data.redirectUrl;
        return;
      }

      setReference(data.reference);
      setInstructions(data.instructions ?? null);
      setPollTicks(0);
      setStep("waiting");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Choix d'un produit (mode portefeuille) ----------
  const pickPlan = (planType: SasPayPlanType) => {
    setSelected({
      kind: "PLAN",
      productKey: planType,
      title: PLAN_PRICES[planType].label,
      amountLabel: formatXof(PLAN_PRICES[planType].amount),
    });
    setStep("method");
  };
  const pickPack = (key: string) => {
    const pack = CREDIT_PACKS.find((p) => p.key === key)!;
    setSelected({
      kind: "CREDITS",
      productKey: key,
      title: pack.label,
      amountLabel: formatXof(pack.amount),
    });
    setStep("method");
  };

  const retry = () => {
    // Scénario 4 : nouvelle tentative = nouvelle Idempotency-Key côté serveur,
    // la facture (ou le produit) reste la même.
    setStatus(null);
    setReference(null);
    setInstructions(null);
    setPollTicks(0);
    setStep("method");
  };

  const mobileFormValid = Boolean(countryIso && network && phone.trim().length >= 6);
  const cardCryptoFormValid = Boolean(countryIso && phone.trim().length >= 6);

  // ============================================================
  // Rendu
  // ============================================================
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-4 py-8"
          onClick={step === "waiting" ? undefined : onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl",
              isLight
                ? "border border-slate-200 bg-white text-slate-900"
                : "border border-[#262626] bg-[#141414] text-white",
            )}
          >
            {/* En-tête */}
            <div className="flex items-center justify-between border-b border-[var(--db-border)] px-6 py-4">
              <h3 className="flex items-center gap-2.5 font-display font-semibold text-[var(--db-text)]">
                <IconShieldCheck size={18} stroke={1.8} className="text-flame" />
                Paiement sécurisé SasPay
              </h3>
              {step !== "waiting" && (
                <button
                  onClick={onClose}
                  className="rounded-lg p-1.5 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]"
                  aria-label="Fermer"
                >
                  <IconX size={18} />
                </button>
              )}
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-6">
              {/* ---------- Choix du produit (wallets) ---------- */}
              {step === "product" && (
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-semibold text-[var(--db-text)]">Choisissez un plan</p>
                    <div className="mt-2 space-y-2">
                      {(Object.keys(PLAN_PRICES) as SasPayPlanType[]).map((key) => (
                        <button
                          key={key}
                          onClick={() => pickPlan(key)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors hover:border-flame/50",
                            isLight ? "border-slate-200 bg-slate-50" : "border-[#262626] bg-[#0A0A0A]",
                          )}
                        >
                          <div>
                            <p className="text-sm font-semibold text-[var(--db-text)]">{PLAN_PRICES[key].label}</p>
                            <p className="text-xs text-[var(--db-muted)]">
                              {PLAN_PRICES[key].note} · {PLAN_CREDITS[key].toLocaleString("fr-FR")} crédits IA inclus
                            </p>
                          </div>
                          <span className="font-display text-sm font-bold text-flame">{formatXof(PLAN_PRICES[key].amount)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--db-text)]">Ou rechargez vos crédits IA</p>
                    <div className="mt-2 space-y-2">
                      {CREDIT_PACKS.map((pack) => (
                        <button
                          key={pack.key}
                          onClick={() => pickPack(pack.key)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors hover:border-flame/50",
                            isLight ? "border-slate-200 bg-slate-50" : "border-[#262626] bg-[#0A0A0A]",
                          )}
                        >
                          <p className="text-sm font-semibold text-[var(--db-text)]">{pack.label}</p>
                          <span className="font-display text-sm font-bold text-flame">{formatXof(pack.amount)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ---------- Résumé du produit ---------- */}
              {selected && step !== "product" && (
                <div className={cn("mb-5 flex items-center justify-between rounded-xl px-4 py-3", isLight ? "bg-slate-50" : "bg-[#0A0A0A]")}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--db-text)]">{selected.title}</p>
                    {step === "waiting" && reference && (
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--db-muted)]">Réf. {reference}</p>
                    )}
                  </div>
                  <span className="ml-3 shrink-0 font-display text-base font-bold text-flame">{selected.amountLabel}</span>
                </div>
              )}

              {/* ---------- Choix de la méthode ---------- */}
              {step === "method" && (
                <div className="space-y-3">
                  {METHODS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        if (m.id === "mobile_money") setStep("mobile");
                        else void initiate(m.id);
                      }}
                      disabled={submitting}
                      className={cn(
                        "flex w-full items-center gap-4 rounded-xl border px-5 py-4 text-left transition-colors hover:border-flame/50 disabled:opacity-60",
                        isLight ? "border-slate-200 bg-slate-50" : "border-[#262626] bg-[#0A0A0A]",
                      )}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame/15 text-flame">
                        <m.icon size={20} stroke={1.7} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[var(--db-text)]">{m.label}</span>
                        <span className="block text-xs text-[var(--db-muted)]">{m.hint}</span>
                      </span>
                      {submitting ? (
                        <IconLoader2 size={18} className="animate-spin text-flame" />
                      ) : (
                        <IconArrowLeft size={18} stroke={1.8} className="rotate-180 text-[var(--db-muted)]" />
                      )}
                    </button>
                  ))}
                  <p className="pt-1 text-center text-[11px] leading-relaxed text-[var(--db-muted)]">
                    La confirmation est vérifiée côté serveur (webhook signé SasPay) —
                    une redirection ne crédite jamais votre compte.
                  </p>
                </div>
              )}

              {/* ---------- Formulaire mobile money / carte / crypto ---------- */}
              {step === "mobile" && selected && (
                <div className="space-y-4">
                  <button
                    onClick={() => setStep("method")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--db-muted)] hover:text-flame"
                  >
                    <IconArrowLeft size={14} /> Changer de moyen de paiement
                  </button>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--db-muted)]">
                      Pays
                    </label>
                    <select
                      value={countryIso}
                      onChange={(e) => {
                        setCountryIso(e.target.value);
                        setNetwork("");
                      }}
                      className="w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-4 py-3 text-sm text-[var(--db-text)] outline-none focus:border-flame/60"
                    >
                      {(countries ?? []).map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {c.name} ({c.currency})
                        </option>
                      ))}
                    </select>
                    {catalogSource === "fallback" && (
                      <p className="mt-1 text-[11px] text-amber-500">Catalogue hors-ligne (instantané statique).</p>
                    )}
                  </div>

                  {country && country.networks.length > 0 && (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--db-muted)]">
                        Réseau mobile money
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {country.networks.map((n) => (
                          <button
                            key={n.code}
                            onClick={() => setNetwork(n.code)}
                            className={cn(
                              "rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors",
                              network === n.code
                                ? "border-flame bg-flame/10 text-flame"
                                : "border-[var(--db-border)] bg-[var(--db-bg)] text-[var(--db-text)] hover:border-flame/40",
                            )}
                          >
                            {n.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {country && country.networks.length === 0 && (
                    <p className="rounded-xl bg-amber-500/10 px-4 py-3 text-xs text-amber-500">
                      Aucun réseau mobile money listé pour ce pays — utilisez la carte bancaire ou la page hébergée.
                    </p>
                  )}

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--db-muted)]">
                      Téléphone (format international)
                    </label>
                    <input autoComplete="off"
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+229 97 50 50 50"
                      className="w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-4 py-3 text-sm text-[var(--db-text)] outline-none placeholder:text-[var(--db-muted)]/60 focus:border-flame/60"
                    />
                  </div>

                  <button
                    onClick={() => void initiate("mobile_money")}
                    disabled={submitting || !mobileFormValid || country?.networks.length === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-flame py-3.5 text-sm font-bold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {submitting ? <IconLoader2 size={16} className="animate-spin" /> : <IconPhoneCall size={16} stroke={2} />}
                    Payer {selected.amountLabel}
                  </button>
                </div>
              )}

              {/* ---------- Écran d'attente USSD ---------- */}
              {step === "waiting" && selected && (
                <div className="flex flex-col items-center py-6 text-center">
                  <span className="relative flex h-16 w-16 items-center justify-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-flame/20" />
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-flame/15 text-flame">
                      <IconPhoneCall size={24} stroke={1.8} />
                    </span>
                  </span>
                  <p className="mt-5 font-display text-base font-bold text-[var(--db-text)]">
                    Validez la demande USSD sur votre téléphone
                  </p>
                  {instructions && (
                    <p className="mt-2 max-w-sm rounded-xl bg-[var(--db-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--db-muted)]">
                      {instructions}
                    </p>
                  )}
                  <p className="mt-3 flex items-center gap-2 text-xs text-[var(--db-muted)]">
                    <IconLoader2 size={14} className="animate-spin text-flame" />
                    Vérification du statut toutes les 3 secondes…
                  </p>
                  {pollTicks > POLL_MAX_TICKS && (
                    <p className="mt-3 max-w-sm rounded-xl bg-amber-500/10 px-4 py-2.5 text-[11px] leading-relaxed text-amber-500">
                      Toujours en attente après plusieurs minutes. Le paiement peut encore aboutir — vous pouvez fermer
                      et vérifier plus tard, ou réessayer ci-dessous.
                    </p>
                  )}
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={onClose}
                      className="rounded-full border border-[var(--db-border)] px-5 py-2.5 text-xs font-semibold text-[var(--db-text)] hover:border-flame/50"
                    >
                      Fermer et vérifier plus tard
                    </button>
                    <button
                      onClick={retry}
                      className="rounded-full bg-[var(--db-surface-2)] px-5 py-2.5 text-xs font-semibold text-[var(--db-text)] hover:text-flame"
                    >
                      Réessayer avec un autre numéro
                    </button>
                  </div>
                </div>
              )}

              {/* ---------- Redirection page hébergée ---------- */}
              {step === "redirect" && (
                <div className="flex flex-col items-center py-10 text-center">
                  <IconLoader2 size={34} className="animate-spin text-flame" />
                  <p className="mt-4 font-display text-base font-bold text-[var(--db-text)]">
                    Redirection vers la page de paiement SasPay…
                  </p>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--db-muted)]">
                    Après paiement, vous reviendrez automatiquement. La validation finale est confirmée côté serveur —
                    votre compte n&apos;est crédité qu&apos;à ce moment-là.
                  </p>
                  {redirectUrl && (
                    <a href={redirectUrl} className="mt-4 text-xs font-semibold text-flame underline underline-offset-2">
                      Si rien ne se passe, cliquez ici
                    </a>
                  )}
                </div>
              )}

              {/* ---------- Succès ---------- */}
              {step === "success" && status && selected && (
                <div className="flex flex-col items-center py-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/15 text-green-500">
                    <IconCheck size={26} stroke={2.4} />
                  </span>
                  <p className="mt-4 font-display text-lg font-bold text-[var(--db-text)]">Paiement confirmé !</p>
                  <p className="mt-1 text-sm text-[var(--db-muted)]">
                    {selected.title} — {selected.amountLabel}
                  </p>
                  {status.creditsGranted ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-flame/15 px-4 py-1.5 text-xs font-semibold text-flame">
                      <IconBolt size={13} stroke={2.2} />
                      +{status.creditsGranted.toLocaleString("fr-FR")} crédits IA ajoutés
                    </p>
                  ) : null}
                  {status.invoiceStatus === "PAID" && (
                    <p className="mt-3 rounded-full bg-green-500/15 px-4 py-1.5 text-xs font-semibold text-green-500">
                      Facture réglée — statut mis à jour
                    </p>
                  )}
                  <button
                    onClick={() => {
                      onClose();
                    }}
                    className="mt-6 rounded-full bg-flame px-8 py-3 text-sm font-bold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02]"
                  >
                    Terminer
                  </button>
                </div>
              )}

              {/* ---------- Échec / expiration / annulation ---------- */}
              {step === "failed" && status && selected && (
                <div className="flex flex-col items-center py-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/15 text-red-500">
                    <IconAlertTriangle size={24} stroke={2} />
                  </span>
                  <p className="mt-4 font-display text-base font-bold text-[var(--db-text)]">
                    {status.status === "EXPIRED"
                      ? "Délai de paiement expiré"
                      : status.status === "CANCELED"
                        ? "Paiement annulé"
                        : "Le paiement a échoué"}
                  </p>
                  <p className="mt-2 max-w-sm rounded-xl bg-[var(--db-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--db-muted)]">
                    {status.failureReason ??
                      "Le paiement n'a pas abouti (solde insuffisant, délai USSD dépassé ou refus de l'opérateur). Aucun montant n'a été débité."}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[var(--db-muted)]">Réf. {status.reference}</p>
                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <button
                      onClick={retry}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-flame px-6 py-3 text-sm font-bold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02]"
                    >
                      <IconRefresh size={15} stroke={2.2} />
                      Réessayer avec un autre numéro ou moyen de paiement
                    </button>
                    <button
                      onClick={onClose}
                      className="rounded-full border border-[var(--db-border)] px-5 py-3 text-xs font-semibold text-[var(--db-text)] hover:border-flame/50"
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
