"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CreditsGauge } from "@/components/dashboard/wallets-ui";
import { PaymentDialog, type SasPayProduct } from "@/components/payments/payment-dialog";
import { PLAN_LABELS, formatDate } from "@/lib/utils";
import { formatXof, PLAN_PRICES, type SasPayPlanType } from "@/lib/payments-public";
import {
  IconPlus,
  IconCreditCard,
  IconShieldCheck,
  IconCalendarCheck,
  IconInfoCircle,
} from "@tabler/icons-react";

interface WalletsViewProps {
  user: {
    name: string;
    email: string;
    planType: string | null;
    planStatus: string | null;
    planRenewsAt: string | null;
    creditsTotal: number;
    creditsUsed: number;
  };
  /** Plan à payer directement (arrivée depuis /services — ?plan=…). */
  initialPlan?: SasPayPlanType | null;
  /** Retour de page hébergée SasPay (?payment=callback) — jamais créditant. */
  paymentCallback?: boolean;
}

export function WalletsView({ user, initialPlan = null, paymentCallback = false }: WalletsViewProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogProduct, setDialogProduct] = useState<SasPayProduct | null>(null);
  // Carte à effet "flip léger" au montage (micro-interaction)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Arrivée depuis /services : le dialogue s'ouvre directement sur le plan choisi.
  useEffect(() => {
    if (initialPlan) {
      setDialogProduct({
        kind: "PLAN",
        productKey: initialPlan,
        title: PLAN_LABELS[initialPlan] ?? initialPlan,
        amountLabel: formatXof(PLAN_PRICES[initialPlan].amount),
      });
      setDialogOpen(true);
    }
  }, [initialPlan]);

  const openDialog = (product: SasPayProduct | null) => {
    setDialogProduct(product);
    setDialogOpen(true);
  };

  const planLabel = user.planType
    ? (PLAN_LABELS[user.planType] ?? user.planType)
    : "Aucun plan actif";
  const planStatus = user.planStatus === "active" ? "ACTIF" : user.planStatus === "pending_payment" ? "PAIEMENT EN ATTENTE" : user.planStatus === "canceled" ? "RÉSILIÉ" : "—";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Carte forfait (style carte bancaire Finexy) */}
        <motion.div
          initial={{ opacity: 0, y: 20, rotateX: -6 }}
          animate={mounted ? { opacity: 1, y: 0, rotateX: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1c1917] via-[#18181b] to-[#0a0a0a] p-7 text-white shadow-2xl shadow-black/40"
        >
          {/* Décor */}
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-flame/25 blur-3xl" />
          <div className="absolute -bottom-14 -left-6 h-40 w-40 rounded-full bg-honey/15 blur-3xl" />
          {/* Puce */}
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                Forfait Clément Labs
              </p>
              <p className="mt-2 font-display text-lg font-bold">{planLabel}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-flame/20 px-3 py-1 text-[11px] font-semibold text-flame">
                <IconShieldCheck size={12} stroke={2} />
                {planStatus}
              </p>
            </div>
            <IconCreditCard size={40} stroke={1.2} className="text-white/25" />
          </div>

          <div className="relative mt-8 flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/50">Titulaire</p>
              <p className="mt-1 font-mono text-sm text-white/90">{user.name.toUpperCase()}</p>
            </div>
            {user.planRenewsAt && (
              <div className="text-right">
                <p className="flex items-center justify-end gap-1.5 text-[10px] uppercase tracking-wider text-white/50">
                  <IconCalendarCheck size={12} stroke={1.8} />
                  Renouvellement
                </p>
                <p className="mt-1 font-mono text-sm text-white/90">{formatDate(user.planRenewsAt)}</p>
              </div>
            )}
          </div>
          <p className="relative mt-5 font-mono text-xs tracking-[0.3em] text-white/40">
            WG •••• •••• •••• 2026
          </p>
        </motion.div>

        {/* Jauge de crédits */}
        <div className="ds-shadow rounded-3xl border border-[var(--db-border)] bg-[var(--db-surface)] p-7">
          <h3 className="font-display font-semibold text-[var(--db-text)]">
            Consommation des crédits IA
          </h3>
          <p className="text-xs text-[var(--db-muted)]">
            Chaque exécution de workflow consomme des crédits API (LLM, WhatsApp, e-mail).
          </p>
          <div className="mt-6">
            <CreditsGauge used={user.creditsUsed} total={user.creditsTotal} />
          </div>
          <button
            onClick={() => openDialog(null)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey py-3 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02]"
          >
            <IconPlus size={16} stroke={2.2} />
            Recharger des crédits ou changer de plan
          </button>
        </div>
      </div>

      {/* Retour de page hébergée SasPay : information, jamais de crédit direct */}
      {paymentCallback && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <IconInfoCircle size={20} stroke={1.8} className="mt-0.5 shrink-0 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-[var(--db-text)]">Retour de paiement SasPay</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--db-muted)]">
              Vous revenez d&apos;une page de paiement. La confirmation est vérifiée côté serveur (webhook signé) —
              vos crédits ou votre plan apparaissent ici automatiquement dès validation, généralement en quelques
              secondes. Rechargez la page si besoin.
            </p>
          </div>
        </div>
      )}

      {/* Info paiements */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
        <h3 className="font-display font-semibold text-[var(--db-text)]">Moyens de paiement</h3>
        <div className="mt-4 grid gap-4 text-sm text-[var(--db-muted)] sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--db-bg)] p-4">
            <p className="font-semibold text-[var(--db-text)]">Mobile Money direct</p>
            <p className="mt-1 text-xs leading-relaxed">
              MTN MoMo, Moov Money, Celtiis Cash (Bénin) et réseaux des pays XOF — push USSD sans quitter le site.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--db-bg)] p-4">
            <p className="font-semibold text-[var(--db-text)]">Carte & crypto</p>
            <p className="mt-1 text-xs leading-relaxed">
              Visa / Mastercard et crypto via la page sécurisée SasPay — redirection puis confirmation serveur.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--db-bg)] p-4">
            <p className="font-semibold text-[var(--db-text)]">Facture instantanée</p>
            <p className="mt-1 text-xs leading-relaxed">
              Chaque paiement est audité (référence WGV-PAY) et visible dans l&apos;onglet Factures.
            </p>
          </div>
        </div>
      </div>

      <PaymentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        product={dialogProduct}
        onPaid={() => router.refresh()}
      />
    </div>
  );
}
