import { cn } from "@/lib/utils";

/**
 * Identité de marque CLÉMENT LABS.
 * - BrandMark  : icône géométrique orange (croissance — barres montantes
 *                blanches, façon fintech) sur dégradé flamme.
 * - BrandWord  : « Clément » (anthracite / blanc selon le thème)
 *                + « Labs » en orange #F97316.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-flame to-honey shadow-sm shadow-orange-500/25 transition-transform group-hover:scale-105",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[60%] w-[60%]" role="presentation">
        <rect x="3.5" y="13" width="4.4" height="7.5" rx="1.4" fill="#ffffff" opacity="0.8" />
        <rect x="9.8" y="8.5" width="4.4" height="12" rx="1.4" fill="#ffffff" />
        <rect x="16.1" y="3.5" width="4.4" height="17" rx="1.4" fill="#ffffff" opacity="0.65" />
      </svg>
    </span>
  );
}

export function BrandWord({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-tight", className)}>
      <span className="text-paper">Clément</span> <span className="text-flame">Labs</span>
    </span>
  );
}
