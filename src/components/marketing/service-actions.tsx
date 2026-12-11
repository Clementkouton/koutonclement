"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  IconArrowUpRight,
  IconCalendarPlus,
  IconCreditCard,
  IconLoader2,
} from "@tabler/icons-react";
import { PaymentDialog, type SasPayProduct } from "@/components/payments/payment-dialog";
import { PLAN_PRICES, formatXof, type SasPayPlanType } from "@/lib/payments-public";

interface ServiceActionsProps {
  /** Titre du service (contexte du paiement). */
  serviceTitle: string;
  /** Slug du service — construit le lien devis /devis?service=[slug]. */
  serviceId?: string;
  /** Plan SasPay à facturer — absent = service sur devis. */
  planKey?: SasPayPlanType;
  /** Libellé de prix affiché sur le bouton (ex. « 350 000 FCFA », « Sur devis »). */
  amountLabel: string;
  /** L'utilisateur possède-t-il une session ? Sinon → création de compte. */
  signedIn: boolean;
}

/**
 * CTA de conversion d'une page service : bouton « Commander ce service »
 * (PaymentDialog SasPay, session requise) et « Demander un devis sur
 * mesure » vers le simulateur /devis?service=[slug] (pré-sélection du pôle).
 * Commande réservée aux utilisateurs connectés : visiteur → page de
 * connexion /login?next=<service>?checkout=1 ; au retour (session valide)
 * le paiement SasPay se rouvre automatiquement pour reprendre la commande.
 */
export function ServiceActions({
  serviceTitle,
  serviceId,
  planKey,
  amountLabel,
  signedIn,
}: ServiceActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const product: SasPayProduct | null = planKey
    ? {
        kind: "PLAN",
        productKey: planKey,
        title: PLAN_PRICES[planKey].label,
        amountLabel: formatXof(PLAN_PRICES[planKey].amount),
      }
    : null;

  const devisHref = serviceId ? `/devis?service=${serviceId}` : "/devis";

  const startPayment = () => {
    if (!signedIn) {
      // Session obligatoire — passage par la page de connexion, qui revient
      // sur ce service avec ?checkout=1 pour reprendre la commande.
      setRedirecting(true);
      router.push(`/login?next=${encodeURIComponent(`${pathname}?checkout=1`)}`);
      return;
    }
    setOpen(true);
  };

  // Retour de connexion (?checkout=1 + session valide) → réouverture du
  // paiement SasPay automatiquement, puis nettoyage du paramètre d'URL.
  useEffect(() => {
    if (!signedIn || !planKey) return;
    if (new URLSearchParams(window.location.search).get("checkout") !== "1") return;
    setOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.delete("checkout");
    window.history.replaceState(window.history.state, "", url.pathname + url.search);
  }, [signedIn, planKey]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {planKey ? (
        <button
          onClick={startPayment}
          disabled={redirecting}
          className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03] disabled:opacity-60"
        >
          {redirecting ? (
            <IconLoader2 size={16} className="animate-spin" />
          ) : (
            <IconCreditCard size={16} stroke={2} />
          )}
          Commander ce service
        </button>
      ) : (
        <Link
          href={devisHref}
          className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03]"
        >
          Demander un devis sur mesure
          <IconArrowUpRight size={15} stroke={2} />
        </Link>
      )}
      {planKey && (
        <Link
          href={devisHref}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
        >
          Demander un devis sur mesure
          <IconArrowUpRight size={15} stroke={2} />
        </Link>
      )}
      <Link
        href="/contact?intent=call"
        className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
      >
        <IconCalendarPlus size={16} stroke={1.8} />
        Réserver un appel
      </Link>

      {/* Paiement SasPay — session requise (Mobile Money, carte, crypto). */}
      <PaymentDialog open={open} onClose={() => setOpen(false)} product={product} />
    </div>
  );
}
