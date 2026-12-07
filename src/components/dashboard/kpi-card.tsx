"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "up" | "down" | "neutral";
  delay?: number;
}

/** Carte KPI animée du dashboard (style Finexy). */
export function KpiCard({ icon, label, value, delta, deltaTone = "up", delay = 0 }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="ds-shadow group relative overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5 transition-colors hover:border-flame/40"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame/12 text-flame">
          {icon}
        </div>
        {delta && (
          <span
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-semibold",
              deltaTone === "up" && "bg-green-500/12 text-green-400",
              deltaTone === "down" && "bg-red-500/12 text-red-400",
              deltaTone === "neutral" && "bg-[var(--db-surface-2)] text-[var(--db-muted)]"
            )}
          >
            {delta}
          </span>
        )}
      </div>
      <p className="mt-4 font-display text-2xl font-bold text-[var(--db-text)] sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-xs text-[var(--db-muted)]">{label}</p>
      <div className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-flame/8 blur-2xl transition-all group-hover:bg-flame/15" />
    </motion.div>
  );
}
