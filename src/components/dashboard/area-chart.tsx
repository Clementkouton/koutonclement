"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export interface WeeklyPoint {
  label: string;
  ai: number;
  saved: number;
}

/**
 * Graphique en aire SVG interactif (style Finexy) :
 * deux séries avec dégradés, tooltip au survol, tracé animé.
 */
export function AreaChart({
  data,
  height = 280,
}: {
  data: WeeklyPoint[];
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);

  const width = 720;
  const padding = { top: 24, right: 16, bottom: 34, left: 44 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const max = Math.max(...data.map((d) => Math.max(d.ai, d.saved))) * 1.15 || 10;
  const x = (i: number) => padding.left + (i / Math.max(data.length - 1, 1)) * innerW;
  const y = (v: number) => padding.top + innerH - (v / max) * innerH;

  const smoothPath = (values: number[]) => {
    const points = values.map((v, i) => [x(i), y(v)] as const);
    if (points.length < 2) return "";
    let path = `M ${points[0][0]} ${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const cx = (x0 + x1) / 2;
      path += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return path;
  };

  const aiPath = smoothPath(data.map((d) => d.ai));
  const savedPath = smoothPath(data.map((d) => d.saved));
  const aiArea = `${aiPath} L ${x(data.length - 1)} ${padding.top + innerH} L ${x(0)} ${padding.top + innerH} Z`;
  const savedArea = `${savedPath} L ${x(data.length - 1)} ${padding.top + innerH} L ${x(0)} ${padding.top + innerH} Z`;

  const gridLines = 4;

  return (
    <div className="relative">
      {/* Légende */}
      <div className="mb-3 flex flex-wrap items-center gap-5 px-1">
        <span className="flex items-center gap-2 text-xs font-medium text-[var(--db-text)]">
          <span className="h-2.5 w-2.5 rounded-full bg-flame" />
          Exécutions IA
        </span>
        <span className="flex items-center gap-2 text-xs font-medium text-[var(--db-text)]">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
          Tâches manuelles économisées
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ height: "auto" }}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="grad-ai" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="grad-saved" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grille */}
        {Array.from({ length: gridLines + 1 }).map((_, i) => {
          const value = (max / gridLines) * i;
          return (
            <g key={i}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={y(value)}
                y2={y(value)}
                stroke="var(--db-border)"
                strokeDasharray="3 5"
              />
              <text
                x={padding.left - 8}
                y={y(value) + 3}
                textAnchor="end"
                className="fill-[var(--db-muted)]"
                fontSize="10"
              >
                {Math.round(value)}
              </text>
            </g>
          );
        })}

        {/* Aires + courbes */}
        <motion.path
          d={savedArea}
          fill="url(#grad-saved)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        />
        <motion.path
          d={aiArea}
          fill="url(#grad-ai)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        />
        <motion.path
          d={aiPath}
          fill="none"
          stroke="#f97316"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
        <motion.path
          d={savedPath}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeDasharray="1 0"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.2, ease: "easeOut" }}
        />

        {/* Zones de survol */}
        {data.map((d, i) => (
          <rect
            key={d.label}
            x={x(i) - innerW / data.length / 2}
            y={padding.top}
            width={innerW / data.length}
            height={innerH}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}

        {/* Guide vertical + points */}
        {hover !== null && (
          <g>
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={padding.top}
              y2={padding.top + innerH}
              stroke="#f97316"
              strokeOpacity="0.4"
            />
            <circle cx={x(hover)} cy={y(data[hover].ai)} r="4.5" fill="#f97316" stroke="var(--db-surface)" strokeWidth="2" />
            <circle cx={x(hover)} cy={y(data[hover].saved)} r="4.5" fill="#38bdf8" stroke="var(--db-surface)" strokeWidth="2" />
          </g>
        )}

        {/* Points permanents discrets */}
        {data.map((d, i) =>
          hover === null ? (
            <g key={d.label}>
              <circle cx={x(i)} cy={y(d.ai)} r="3" fill="#f97316" opacity="0.85" />
              <circle cx={x(i)} cy={y(d.saved)} r="2.5" fill="#38bdf8" opacity="0.85" />
            </g>
          ) : null
        )}

        {/* Labels des semaines */}
        {data.map((d, i) => (
          <text
            key={d.label}
            x={x(i)}
            y={height - 10}
            textAnchor="middle"
            className="fill-[var(--db-muted)]"
            fontSize="10"
          >
            {d.label}
          </text>
        ))}
      </svg>

      {/* Tooltip */}
      {hover !== null && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl border border-[var(--db-border)] bg-[var(--db-surface-2)] px-3.5 py-2.5 shadow-xl"
          style={{
            left: `${((x(hover) / width) * 100).toFixed(2)}%`,
            top: 0,
          }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--db-muted)]">
            Semaine {data[hover].label}
          </p>
          <p className="mt-1 flex items-center gap-2 text-xs text-[var(--db-text)]">
            <span className="h-2 w-2 rounded-full bg-flame" />
            {data[hover].ai} exécutions IA
          </p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-[var(--db-text)]">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            {data[hover].saved} tâches économisées
          </p>
        </div>
      )}
    </div>
  );
}
