"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  IconArrowRight,
  IconSparkles,
  IconLayoutGrid,
  IconCircleCheck,
} from "@tabler/icons-react";
import { TECH_STACK, OWNER } from "@/lib/content";

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function Hero() {
  return (
    <section className="relative overflow-hidden hero-glow dot-grid pt-36 pb-16 sm:pt-44">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-4xl">
          {/* Badge animé */}
          <motion.div variants={item}>
            <span className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-medium text-green-700 dark:text-green-300">
              <span className="h-2 w-2 rounded-full bg-green-500 pulse-dot dark:bg-green-400" />
              {OWNER.availability}
              <IconSparkles size={16} stroke={1.8} className="text-green-700 dark:text-green-300" />
            </span>
          </motion.div>

          {/* Titre XXL */}
          <motion.h1
            variants={item}
            className="mt-7 font-display text-5xl font-bold leading-[1.05] tracking-tight text-paper sm:text-6xl lg:text-7xl"
          >
            Automatisez votre business avec l&apos;
            <span className="text-gradient-flame">intelligence artificielle</span>.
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

          {/* Double CTA */}
          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/contact?intent=project"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-7 py-3.5 font-semibold text-night shadow-xl shadow-flame/25 transition-transform hover:scale-[1.03]"
            >
              Démarrer un projet
              <IconArrowRight
                size={18}
                stroke={2.2}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-7 py-3.5 font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
            >
              <IconLayoutGrid size={18} stroke={1.8} />
              Explorer mes réalisations
            </Link>
          </motion.div>

          {/* Preuves rapides */}
          <motion.div variants={item} className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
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
      </div>

      {/* Bannière de preuve sociale — marquee technologies */}
      <div className="mt-16 border-y border-line/70 bg-panel/40 py-5 marquee-mask">
        <div className="flex w-max animate-marquee gap-10 px-5">
          {[...TECH_STACK, ...TECH_STACK].map((tech, i) => (
            <span
              key={`${tech}-${i}`}
              className="flex items-center gap-2.5 whitespace-nowrap font-display text-sm font-medium text-mist"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
