import Link from "next/link";
import {
  IconArrowLeft,
  IconChartBar,
  IconInvoice,
  IconMessages,
  IconSparkles,
  IconCircleCheck,
} from "@tabler/icons-react";
import { OWNER, PROJECTS } from "@/lib/content";
import { BrandMark, BrandWord } from "@/components/brand-logo";
import { AnimatedGridBackground } from "@/components/ui/21st/animated-grid-background";

/**
 * Split Sign-In — pattern « Split Sign-In » 21st.dev : formulaire épuré à
 * gauche (children), panneau visuel mettant en valeur l'espace client &
 * pilotage Clément Labs à droite (masqué sous lg). Aucune interactivité
 * ici : shell statique compatible Server Component.
 */
export function AuthShell({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const liveProjects = PROJECTS.filter((p) => p.status.toLowerCase().includes("production"));

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* ---------- Colonne formulaire ---------- */}
      <div className="relative flex flex-col justify-center px-5 py-28 sm:px-8">
        <Link
          href="/"
          className="absolute left-5 top-6 inline-flex items-center gap-2 text-sm font-medium text-mist transition-colors hover:text-flame sm:left-8"
        >
          <IconArrowLeft size={16} stroke={2} />
          Retour à l&apos;accueil
        </Link>
        <div className="mx-auto w-full max-w-md">
          {children}
        </div>
        <p className="mx-auto mt-8 hidden w-full max-w-md text-xs leading-relaxed text-mist/80 sm:block">
          En vous connectant, vous accédez à votre Centre de Commandement : suivi des
          livraisons, devis et factures SasPay, messagerie directe et copilote IA.
        </p>
      </div>

      {/* ---------- Panneau visuel (desktop) ---------- */}
      <div className="relative hidden overflow-hidden border-l border-line bg-night lg:block">
        <AnimatedGridBackground />
        <div className="relative flex h-full flex-col justify-center px-12 py-16 xl:px-16">
          <div className="flex items-center gap-3">
            <BrandMark className="h-11 w-11" />
            <BrandWord className="text-2xl" />
          </div>
          <h2 className="mt-8 font-display text-4xl font-bold leading-tight tracking-tight text-paper">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-mist">
            Un portail unique pour piloter vos projets, automatisations et paiements —
            avec la transparence d&apos;une équipe produit dédiée.
          </p>

          <ul className="mt-9 space-y-4">
            {[
              { icon: IconChartBar, text: "KPIs en temps réel : exécutions IA, livraisons, coûts" },
              { icon: IconInvoice, text: "Devis & factures SasPay — Mobile Money, carte, crypto" },
              { icon: IconMessages, text: "Messagerie directe et copilote IA (⌘J) disponible partout" },
              { icon: IconSparkles, text: "Historique complet : chaque étape est horodatée et traçable" },
            ].map((f) => (
              <li key={f.text} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-flame/30 bg-flame/10 text-flame">
                  <f.icon size={18} stroke={1.7} />
                </span>
                <span className="pt-1.5 text-sm leading-relaxed text-paper/85">{f.text}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-2xl border border-line bg-panel/70 p-5 backdrop-blur-md">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-green-600 dark:text-green-300">
              <span className="h-2 w-2 rounded-full bg-green-500 pulse-dot" />
              Plateformes opérationnelles — {liveProjects.length}/{PROJECTS.length} en ligne
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {liveProjects.map((p) => (
                <span
                  key={p.slug}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-night px-3 py-1 text-xs text-mist"
                >
                  <IconCircleCheck size={13} stroke={1.8} className="text-flame" />
                  {p.title}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs text-mist">{OWNER.availability} — réponse sous 24h ouvrées.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
