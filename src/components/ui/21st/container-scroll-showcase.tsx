"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { IconChartBar, IconLayoutDashboard, IconWallet } from "@tabler/icons-react";

/**
 * ContainerScrollShowcase — pattern « Container Scroll Animation » 21st.dev :
 * cadre de démonstration en légère perspective 3D qui se redresse au
 * défilement (useScroll + useTransform). Présente l'aperçu du Centre de
 * Commandement Clément Labs (KPIs tabular-nums, graphique SVG, statuts).
 */
export function ContainerScrollShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [0.4, 1]);

  return (
    <div ref={ref} className="mt-16 [perspective:1200px]">
      <motion.div
        style={{ rotateX, scale, opacity, transformStyle: "preserve-3d" }}
        className="mx-auto max-w-5xl rounded-3xl border border-line bg-panel shadow-2xl shadow-black/40"
      >
        {/* Barre de fenêtre */}
        <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
          <span className="ml-3 truncate font-mono text-xs text-mist">
            clement-labs — Centre de Commandement
          </span>
          <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-1 text-[11px] font-medium text-green-600 dark:text-green-300 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 pulse-dot" />
            6 plateformes opérationnelles
          </span>
        </div>

        {/* Aperçu dashboard : KPIs + graphe */}
        <div className="grid gap-4 p-5 sm:p-6 md:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: IconLayoutDashboard, value: "6", label: "Plateformes" },
                { icon: IconChartBar, value: "148", label: "Utilisateurs gérés" },
                { icon: IconWallet, value: "24 h", label: "Réponse max" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-line bg-night px-3 py-3.5 text-center sm:px-4"
                >
                  <kpi.icon size={16} stroke={1.8} className="mx-auto text-flame" />
                  <p className="mt-1.5 font-display text-lg font-bold tabular-nums text-paper sm:text-xl">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] leading-tight text-mist">{kpi.label}</p>
                </div>
              ))}
            </div>
            {/* Graphique SVG — exécutions automatisées */}
            <div className="rounded-2xl border border-line bg-night p-4">
              <p className="text-xs font-medium text-mist">Exécutions automatisées — 7 derniers jours</p>
              <svg viewBox="0 0 320 88" className="mt-2 h-20 w-full" role="img" aria-label="Graphique d'exécutions">
                <polyline
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="0,70 45,58 90,62 135,40 180,46 225,24 270,30 320,12"
                />
                {[70, 58, 62, 40, 46, 24, 30, 12].map((y, i) => (
                  <circle key={i} cx={i * 45} cy={y} r="3" fill="#f97316" />
                ))}
              </svg>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "Factures SasPay", status: "24 émises", tone: "text-green-500" },
              { label: "Livraisons client", status: "3 en cours", tone: "text-flame" },
              { label: "Assistants IA", status: "Actifs 24/7", tone: "text-honey" },
              { label: "Audit sécurité", status: "Aucune alerte", tone: "text-green-500" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between rounded-2xl border border-line bg-night px-4 py-3"
              >
                <span className="text-sm text-paper">{row.label}</span>
                <span className={`text-xs font-semibold tabular-nums ${row.tone}`}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
