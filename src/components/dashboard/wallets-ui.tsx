"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconX,
  IconLoader2,
  IconBolt,
  IconCreditCard,
  IconExternalLink,
} from "@tabler/icons-react";
import { PLANS, type Currency } from "@/lib/content";
import { PLAN_LABELS } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface RechargeModalProps {
  open: boolean;
  onClose: () => void;
  session: { name: string; email: string };
}

/** Modale de recharge : souscription Chariow ou demande enregistrée en base. */
export function RechargeModal({ open, onClose, session }: RechargeModalProps) {
  const [currency, setCurrency] = useState<Currency>("FCFA");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const subscribe = async (planType: string, planId: string) => {
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: session.name, email: session.email, plan: planType, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      toast.success("Demande de recharge enregistrée !", {
        description: "Lien de paiement Chariow envoyé par e-mail — les crédits sont ajoutés automatiquement après paiement.",
      });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--db-border)] px-6 py-4">
              <h3 className="flex items-center gap-2.5 font-display font-semibold text-[var(--db-text)]">
                <IconBolt size={18} stroke={1.8} className="text-flame" />
                Recharger / changer de plan
              </h3>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]"
                aria-label="Fermer"
              >
                <IconX size={18} />
              </button>
            </div>

            <div className="p-6">
              <p className="text-sm text-[var(--db-muted)]">
                Choisissez une offre : après paiement Chariow, vos crédits et votre plan sont
                activés automatiquement dans ce dashboard.
              </p>

              {/* Devise */}
              <div className="mt-4 flex items-center gap-2">
                {(["FCFA", "USD", "EUR"] as Currency[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCurrency(c)}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                      currency === c
                        ? "bg-flame text-night"
                        : "border border-[var(--db-border)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Plans */}
              <div className="mt-5 space-y-3">
                {PLANS.filter((p) => !p.onDemand).map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => subscribe(plan.type, plan.id)}
                    disabled={loadingPlan !== null}
                    className="flex w-full items-center justify-between rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-5 py-4 text-left transition-colors hover:border-flame/50 disabled:opacity-60"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--db-text)]">{plan.name}</p>
                      <p className="mt-0.5 text-xs text-[var(--db-muted)]">{plan.tagline}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-sm font-bold text-flame">
                        {plan.prices[currency]}
                      </span>
                      {loadingPlan === plan.id ? (
                        <IconLoader2 size={16} className="animate-spin text-flame" />
                      ) : (
                        <IconCreditCard size={16} stroke={1.8} className="text-[var(--db-muted)]" />
                      )}
                    </div>
                  </button>
                ))}

                {/* Sur mesure */}
                <Link
                  href="/contact?intent=devis"
                  className="flex w-full items-center justify-between rounded-xl border border-dashed border-[var(--db-border)] px-5 py-4 text-left transition-colors hover:border-flame/50"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--db-text)]">
                      Architecture SaaS sur mesure
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--db-muted)]">Devis après appel de cadrage</p>
                  </div>
                  <IconExternalLink size={16} stroke={1.8} className="text-[var(--db-muted)]" />
                </Link>
              </div>

              <p className="mt-5 text-center text-xs text-[var(--db-muted)]">
                Paiement sécurisé Chariow · Mobile Money & carte bancaire
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Jauge de consommation des crédits IA. */
export function CreditsGauge({
  used,
  total,
}: {
  used: number;
  total: number;
}) {
  const ratio = total > 0 ? used / total : 0;
  const percent = Math.round(ratio * 100);
  const radius = 70;
  const circumference = Math.PI * radius; // demi-cercle
  const dash = ratio * circumference;
  const color = percent < 60 ? "#22c55e" : percent < 85 ? "#f97316" : "#ef4444";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 105" className="w-56">
        {/* Piste */}
        <path
          d={`M 20 95 A ${radius} ${radius} 0 0 1 160 95`}
          fill="none"
          stroke="var(--db-border)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Valeur */}
        <motion.path
          d={`M 20 95 A ${radius} ${radius} 0 0 1 160 95`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference}` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="-mt-9 text-center">
        <p className="font-display text-3xl font-bold text-[var(--db-text)]">{percent} %</p>
        <p className="mt-1 text-xs text-[var(--db-muted)]">
          {used.toLocaleString("fr-FR")} / {total.toLocaleString("fr-FR")} crédits consommés
        </p>
        <p className="mt-2 text-xs font-semibold" style={{ color }}>
          {(total - used).toLocaleString("fr-FR")} crédits restants
        </p>
      </div>
    </div>
  );
}
