"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

/**
 * Graphique en anneau SVG interactif (style Finexy) :
 * segments animés, mise en avant au survol, libellé central contextuel.
 */
export function DonutChart({
  segments,
  size = 220,
  thickness = 30,
}: {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;

  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let offset = 0;
  const arcs = segments.map((seg) => {
    const fraction = seg.value / total;
    const arc = { ...seg, fraction, dashLength: fraction * circumference, offset };
    offset += fraction * circumference;
    return arc;
  });

  const active = hover !== null ? arcs[hover] : null;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--db-border)"
            strokeWidth={thickness}
          />
          {arcs.map((arc, i) => (
            <motion.circle
              key={arc.label}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={hover === i ? thickness + 6 : thickness}
              strokeDasharray={`${arc.dashLength} ${circumference - arc.dashLength}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="butt"
              initial={{ opacity: 0 }}
              animate={{ opacity: hover === null || hover === i ? 1 : 0.35 }}
              transition={{ duration: 0.25 }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: "pointer", transition: "stroke-width 0.2s ease" }}
            />
          ))}
        </svg>

        {/* Centre */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {active ? (
            <>
              <p className="tabular-nums font-display text-2xl font-bold text-[var(--db-text)]">
                {Math.round(active.fraction * 100)} %
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--db-muted)]">{active.label}</p>
              <p className="tabular-nums text-[11px] text-[var(--db-muted)]">
                {active.value.toLocaleString("fr-FR")} exécutions
              </p>
            </>
          ) : (
            <>
              <p className="tabular-nums font-display text-2xl font-bold text-[var(--db-text)]">
                {total.toLocaleString("fr-FR")}
              </p>
              <p className="mt-0.5 text-xs text-[var(--db-muted)]">exécutions ce mois-ci</p>
            </>
          )}
        </div>
      </div>

      {/* Légende */}
      <div className="w-full space-y-2.5">
        {arcs.map((arc, i) => (
          <button
            key={arc.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
              hover === i ? "bg-[var(--db-surface-2)]" : ""
            }`}
          >
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: arc.color }} />
            <span className="flex-1 text-sm text-[var(--db-text)]">{arc.label}</span>
            <span className="text-sm font-semibold text-[var(--db-muted)]">
              {Math.round(arc.fraction * 100)} %
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
