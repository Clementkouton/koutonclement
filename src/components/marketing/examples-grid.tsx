"use client";

import { useState } from "react";
import { IconArrowUpRight, IconSparkles } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface ExamplesGridProps {
  examples: { title: string; description: string; price?: string; duration?: string }[];
}

/**
 * Grille interactive « Exemples de sous-services & cas d'usage » :
 * chaque carte se déploie au clic (titre + description complète,
 * accent orange) — état par défaut compact sur deux lignes.
 */
export function ServiceExamplesGrid({ examples }: ExamplesGridProps) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {examples.map((example, i) => {
        const expanded = active === i;
        return (
          <button
            key={example.title}
            onClick={() => setActive(expanded ? null : i)}
            aria-expanded={expanded}
            className={cn(
              "group flex flex-col rounded-2xl border p-6 text-left transition-colors",
              expanded
                ? "border-flame/50 bg-panel shadow-lg shadow-flame/10"
                : "border-line bg-panel hover:border-flame/30"
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                expanded
                  ? "border-flame/40 bg-flame/15 text-flame"
                  : "border-line bg-night text-mist group-hover:text-flame"
              )}
            >
              <IconSparkles size={17} stroke={1.8} />
            </span>
            <h3
              className={cn(
                "mt-4 font-display font-bold transition-colors",
                expanded ? "text-flame" : "text-paper group-hover:text-flame"
              )}
            >
              {example.title}
            </h3>
            <p
              className={cn(
                "mt-2 text-sm leading-relaxed text-mist transition-[max-height,opacity]",
                expanded ? "line-clamp-none opacity-100" : "line-clamp-2 opacity-80"
              )}
            >
              {example.description}
            </p>
            {example.price && (
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-flame/30 bg-flame/10 px-2.5 py-1 text-[11px] font-semibold text-flame">
                Tarif indicatif : {example.price}
                {example.duration ? ` · ${example.duration}` : ""}
              </span>
            )}
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-flame">
              {expanded ? "Réduire" : "Détails"}
              <IconArrowUpRight
                size={13}
                stroke={2}
                className={cn(
                  "transition-transform",
                  expanded ? "rotate-90" : "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                )}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
