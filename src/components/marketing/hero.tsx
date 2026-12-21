"use client";

import { motion } from "framer-motion";
import { IconArrowRight, IconLayoutGrid, IconCircleCheck } from "@tabler/icons-react";
import { OWNER, TECH_STACK } from "@/lib/content";
import { AnimatedGridBackground } from "@/components/ui/21st/animated-grid-background";
import { TextRotate } from "@/components/ui/21st/text-rotate";
import { LiquidGlassButton } from "@/components/ui/21st/liquid-glass-button";
import { ContainerScrollShowcase } from "@/components/ui/21st/container-scroll-showcase";
import { LogoMarquee } from "@/components/ui/21st/logo-marquee";
import { NumberTicker } from "@/components/ui/21st/number-ticker";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

/** Expertises clés en rotation (pattern Text Rotate 21st.dev). */
const EXPERTISES = [
  "des plateformes SaaS sur mesure",
  "des agents IA autonomes",
  "des workflows n8n automatisés",
  "des systèmes web sécurisés",
];

/** Indicateurs de production réels (chiffres vérifiables sur ce site). */
const HERO_STATS = [
  { value: 6, suffix: "", label: "plateformes en production" },
  { value: 4, suffix: "", label: "pôles d'expertise" },
  { value: 24, suffix: " h", label: "délai de réponse maximum" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-36 pb-16 sm:pt-44">
      {/* Grille architecturale + faisceaux orange (pattern 21st.dev) */}
      <AnimatedGridBackground />

      <div className="relative w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-4xl">
          {/* Badge animé */}
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-medium text-green-700 dark:text-green-300">
              <span className="h-2 w-2 rounded-full bg-green-500 pulse-dot dark:bg-green-400" />
              {OWNER.availability}
            </span>
          </motion.div>

          {/* Titre XXL avec rotation d'expertises */}
          <motion.h1
            variants={item}
            className="mt-7 font-display text-5xl font-bold leading-[1.08] tracking-tight text-paper sm:text-6xl lg:text-7xl"
          >
            Clément Labs construit <TextRotate phrases={EXPERTISES} className="align-baseline" />.
          </motion.h1>

          {/* Sous-titre */}
          <motion.p
            variants={item}
            className="mt-7 max-w-2xl text-lg leading-relaxed text-mist sm:text-xl"
          >
            Clément Kouton — ingénieur génie logiciel (Master 2 GL à l&apos;IFRI) — conçoit des
            plateformes SaaS sur mesure, des workflows d&apos;automatisation IA et des assistants
            virtuels qui travaillent pour vous 24/7. Résultats mesurables, livraisons hebdomadaires.
          </motion.p>

          {/* Double CTA — LiquidGlassButton (pattern Shimmer 21st.dev) */}
          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
            <LiquidGlassButton href="/contact?intent=project" size="lg" variant="primary">
              Démarrer un projet
              <IconArrowRight size={18} stroke={2.2} />
            </LiquidGlassButton>
            <LiquidGlassButton href="/projects" size="lg" variant="glass">
              <IconLayoutGrid size={18} stroke={1.8} />
              Explorer mes réalisations
            </LiquidGlassButton>
          </motion.div>

          {/* Indicateurs de production — compteurs animés tabular-nums */}
          <motion.div variants={item} className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl font-bold text-flame">
                  <NumberTicker value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-sm text-mist">{stat.label}</p>
              </div>
            ))}
          </motion.div>

          {/* Preuves rapides */}
          <motion.div variants={item} className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {[
              "Réponse sous 24h ouvrées",
              "Livraisons hebdomadaires",
              "Code & données 100 % à vous",
            ].map((proof) => (
              <span key={proof} className="inline-flex items-center gap-2 text-sm text-mist">
                <IconCircleCheck size={16} stroke={1.8} className="text-flame" />
                {proof}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Démonstration interactive — Centre de Commandement (perspective 3D au scroll) */}
        <ContainerScrollShowcase />
      </div>

      {/* Écosystème technique — ruban infini avec fondu sur les bords */}
      <div className="mt-16 border-y border-line/70 bg-panel/40">
        <LogoMarquee items={TECH_STACK} />
      </div>
    </section>
  );
}
