"use client";

import { motion } from "framer-motion";

// ============================================================
// WEBGIVEVERSE — UI du portefeuille (jauge de crédits IA)
// ------------------------------------------------------------
// Les recharges et changements de plan passent EXCLUSIVEMENT par le
// PaymentDialog SasPay (src/components/payments/payment-dialog.tsx),
// monté par WalletsView : Mobile Money (push USSD), carte bancaire,
// crypto ou page hébergée — aucune passerelle tierce.
// ============================================================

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
