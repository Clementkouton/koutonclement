"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { IconCheck, IconCalendarPlus, IconLoader2, IconSparkles } from "@tabler/icons-react";
import { PLANS, type Currency } from "@/lib/content";
import { cn } from "@/lib/utils";

const CURRENCIES: Currency[] = ["FCFA", "USD", "EUR"];

interface PricingCardsProps {
  session: { name: string; email: string } | null;
}

export function PricingCards({ session }: PricingCardsProps) {
  const [currency, setCurrency] = useState<Currency>("FCFA");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const router = useRouter();

  const subscribe = async (planId: string, planType: string) => {
    // Utilisateur non connecté -> création de compte (la demande est enregistrée côté serveur)
    if (!session) {
      router.push(`/register?plan=${planType}&currency=${currency}`);
      return;
    }
    // Utilisateur connecté -> demande de devis enregistrée en base + toast
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: session.name,
          email: session.email,
          plan: planType,
          currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      toast.success("Demande enregistrée !", {
        description:
          "Clément vous recontacte sous 24h ouvrées. Le règlement se fait via SasPay (Mobile Money, carte bancaire ou crypto) — suivez l'avancement dans votre espace client.",
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div>
      {/* Sélecteur de devise */}
      <div className="flex items-center justify-center gap-1 rounded-full border border-line bg-panel p-1.5 w-fit mx-auto">
        {CURRENCIES.map((c) => (
          <button
            key={c}
            onClick={() => setCurrency(c)}
            className={cn(
              "relative rounded-full px-6 py-2 text-sm font-semibold transition-colors",
              currency === c ? "text-night" : "text-mist hover:text-paper"
            )}
          >
            {currency === c && (
              <span
                className="absolute inset-0 rounded-full bg-gradient-to-r from-flame to-honey"
                style={{ zIndex: 0 }}
              />
            )}
            <span className="relative z-10">{c}</span>
          </button>
        ))}
      </div>

      {/* Grille des packs */}
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "glow-card relative flex flex-col rounded-3xl border p-8",
              plan.popular
                ? "border-flame/50 bg-gradient-to-b from-flame/10 via-panel to-panel shadow-xl shadow-flame/10"
                : "border-line bg-panel"
            )}
          >
            {plan.popular && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-flame to-honey px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-night shadow-lg shadow-flame/30">
                <IconSparkles size={13} stroke={2.2} />
                Populaire
              </span>
            )}

            <h3 className="font-display text-xl font-bold text-paper">{plan.name}</h3>
            <p className="mt-1.5 text-sm text-mist">{plan.tagline}</p>

            <div className="mt-6">
              <p
                className={cn(
                  "font-display font-bold tracking-tight",
                  plan.onDemand ? "text-2xl text-flame" : "text-4xl text-paper"
                )}
              >
                {plan.prices[currency]}
              </p>
              {!plan.onDemand && (
                <p className="mt-1.5 text-xs text-mist">
                  Paiement unique · FCFA / USD / EUR acceptés
                </p>
              )}
              {plan.onDemand && (
                <p className="mt-1.5 text-xs text-mist">Devis détaillé après appel de cadrage</p>
              )}
            </div>

            <ul className="mt-7 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-3 text-sm text-paper/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-flame/15 text-flame">
                    <IconCheck size={12} stroke={2.5} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>

            <div className="mt-8 space-y-3">
              <button
                onClick={() => !plan.onDemand && subscribe(plan.id, plan.type)}
                disabled={loadingPlan === plan.id}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-transform hover:scale-[1.02]",
                  plan.popular
                    ? "bg-gradient-to-r from-flame to-honey text-night shadow-lg shadow-flame/25"
                    : "bg-paper text-night hover:bg-flame hover:text-night",
                  plan.onDemand && "hidden"
                )}
              >
                {loadingPlan === plan.id && <IconLoader2 size={16} className="animate-spin" />}
                Souscrire — {plan.prices[currency]}
              </button>
              {!plan.onDemand && (
                <button
                  onClick={() => router.push(`/dashboard/wallets?plan=${plan.type}`)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-flame/50 py-3 text-sm font-semibold text-flame transition-colors hover:bg-flame/10"
                >
                  Payer maintenant — Mobile Money / carte
                </button>
              )}
              {plan.onDemand && (
                <Link
                  href="/contact?intent=devis"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-paper py-3 text-sm font-semibold text-night transition-colors hover:bg-flame hover:text-night"
                >
                  Demander un devis
                </Link>
              )}
              <Link
                href="/contact?intent=call"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-line py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
              >
                <IconCalendarPlus size={16} stroke={1.8} />
                Réserver un appel
              </Link>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-mist">
        Paiement sécurisé via SasPay (Mobile Money MTN / Moov / Celtiis, carte bancaire, crypto) ·
        Facture automatiquement disponible dans votre espace client
      </p>
    </div>
  );
}
