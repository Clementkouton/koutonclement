"use client";

import { motion } from "framer-motion";

/**
 * AnimatedGridBackground — pattern « Vercel Hero / Background Paths » 21st.dev :
 * grille architecturale SVG subtile + faisceau lumineux orange discret qui
 * respire lentement. Purement décoratif (pointer-events-none, aria-hidden),
 * derrière le contenu du hero — aucune couleur hors charte.
 */
export function AnimatedGridBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Grille architecturale — deux couches SVG pattern. Masque radial : la
          grille s'estompe harmonieusement vers les bords (ellipse centrée à
          50 % / 40 %) sans jamais gêner la lecture du titre. Lignes adoucies
          en mode clair (slate-200/60), token line/40 conservé en mode sombre. */}
      <svg
        className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_50%,transparent_100%)]"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 40%, #000 50%, transparent 100%)",
        }}
        role="presentation"
      >
        <defs>
          <pattern id="grid-lg" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M 64 0 L 0 0 0 64" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#grid-lg)"
          className="text-slate-200/60 dark:text-line/40"
        />
      </svg>
      {/* Faisceau lumineux orange — respirations lentes, très discret */}
      <motion.div
        className="absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(249, 115, 22, 0.07), transparent)",
        }}
        animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.12, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 right-0 h-[360px] w-[520px] rounded-full translate-x-1/4 translate-y-1/3"
        style={{
          background:
            "radial-gradient(closest-side, rgba(245, 158, 11, 0.05), transparent)",
        }}
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
