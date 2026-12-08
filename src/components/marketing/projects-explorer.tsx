"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, type ProjectCategory } from "@/lib/content";
import { ProjectCard } from "@/components/marketing/project-card";
import { cn } from "@/lib/utils";

const FILTERS: Array<"Tous" | ProjectCategory> = [
  "Tous",
  "SaaS & Web",
  "Automatisation & IA",
  "Outils & Infrastructure",
];

export function ProjectsExplorer() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tous");

  const filtered = useMemo(
    () => (filter === "Tous" ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  );

  return (
    <div>
      {/* Filtres */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "relative rounded-full px-5 py-2.5 text-sm font-medium transition-colors",
              filter === f
                ? "text-night"
                : "border border-line bg-panel text-mist hover:border-flame/40 hover:text-paper"
            )}
          >
            {filter === f && (
              <motion.span
                layoutId="filter-pill"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-flame to-honey"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10">{f}</span>
          </button>
        ))}
      </div>

      {/* Grille filtrée */}
      <motion.div layout className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((project) => (
            <motion.div
              key={project.slug}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3 }}
            >
              <ProjectCard project={project} className="h-full" />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
