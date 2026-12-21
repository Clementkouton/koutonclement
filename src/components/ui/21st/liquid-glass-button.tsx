"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type LiquidGlassButtonProps = {
  /** Destination — le composant rend un <Link> interne si fourni. */
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "glass";
  size?: "md" | "lg";
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
};

/**
 * LiquidGlassButton — pattern « Shimmer Button » 21st.dev, adapté à la
 * charte Clément Labs : aplat orange #F97316, bordure supérieure lumineuse
 * et reflet verre qui traverse le bouton au survol (translate shimmer).
 * Variante `glass` : verre dépoli backdrop-blur sur fond de panneau.
 * Aucun dégradé violet/bleu — uniquement la palette du design system.
 */
export function LiquidGlassButton({
  href,
  onClick,
  variant = "primary",
  size = "md",
  className,
  children,
  ariaLabel,
  disabled = false,
}: LiquidGlassButtonProps) {
  const classes = cn(
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-semibold whitespace-nowrap transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none",
    size === "lg" ? "px-8 py-3.5 text-base" : "px-6 py-3 text-sm",
    variant === "primary"
      ? "bg-flame text-[var(--on-accent)] shadow-xl shadow-flame/25"
      : "border border-line bg-panel/80 backdrop-blur-md text-paper hover:border-flame/50 hover:text-flame",
    className
  );

  const inner = (
    <>
      {/* Bordure supérieure lumineuse (aplat clair, pas de gradient) */}
      {variant === "primary" && (
        <span className="absolute inset-x-4 top-px h-px bg-white/40" aria-hidden />
      )}
      {/* Reflet verre animé — traverse le bouton au survol */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-y-2 -left-1/2 w-1/2 skew-x-[-20deg] bg-white/15 opacity-0 transition-all duration-500 ease-out group-hover:left-[110%] group-hover:opacity-100 motion-reduce:hidden"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    return (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="inline-flex">
        <Link href={href} className={classes} aria-label={ariaLabel}>
          {inner}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={classes}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {inner}
    </motion.button>
  );
}
