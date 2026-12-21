import Link from "next/link";
import {
  IconArrowRight,
  IconRobot,
  IconMessageChatbot,
  IconCode,
  IconShieldLock,
  IconSearch,
  IconBuildingFactory2,
  IconRocket,
  IconQuote,
  IconCalendarPlus,
} from "@tabler/icons-react";
import { PROJECTS, SERVICE_POLES, TESTIMONIALS, OWNER, FAQS } from "@/lib/content";
import { Hero } from "@/components/marketing/hero";
import { ProjectCard } from "@/components/marketing/project-card";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";
import { SpotlightCard } from "@/components/ui/21st/spotlight-card";
import { LiquidGlassButton } from "@/components/ui/21st/liquid-glass-button";
import { JsonLd } from "@/components/seo/json-ld";
import { cn } from "@/lib/utils";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Audit & Architecture",
    description:
      "Appel de cadrage (30 min), analyse de vos processus et chiffrage du ROI. Vous recevez une architecture claire : schéma de données, choix techniques et plan de livraison hebdomadaire.",
    icon: IconSearch,
  },
  {
    number: "02",
    title: "Développement IA & Intégration",
    description:
      "Construction des workflows (n8n / Make) et de l'application (Next.js + PostgreSQL). Chaque semaine, un livrable testable dans votre environnement — aucune surprise finale.",
    icon: IconBuildingFactory2,
  },
  {
    number: "03",
    title: "Déploiement & Portail Client",
    description:
      "Mise en production sur Vercel avec monitoring et alertes. Vous suivez l'avancement, les exécutions IA et les factures depuis votre portail client dédié — comme dans une vraie équipe produit.",
    icon: IconRocket,
  },
];

const SERVICE_ICONS = [IconCode, IconRobot, IconMessageChatbot, IconShieldLock];

export default function HomePage() {
  const featured = PROJECTS.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      {/* Données structurées — FAQPage (skill seo-google) */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
      <Hero />

      {/* ---------- Projets phares : grille asymétrique ---------- */}
      <section className="py-24">
        <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal>
            <SectionHeading
              eyebrow="Projets phares"
              title="Des plateformes SaaS et systèmes IA en production"
              description="Découvrez nos architectures logicielles, solutions d'automatisation et produits numériques conçus pour la performance et la scalabilité."
            />
          </Reveal>

          <div className="mt-14 grid gap-6 lg:grid-cols-6">
            {/* Grille asymétrique */}
            {featured.map((project, i) => (
              <Reveal
                key={project.slug}
                delay={i * 0.08}
                className={cn(
                  i === 0 && "lg:col-span-4",
                  i === 1 && "lg:col-span-2",
                  i === 2 && "lg:col-span-2",
                  i === 3 && "lg:col-span-4"
                )}
              >
                <ProjectCard project={project} large={i % 2 === 0} className="h-full" />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 text-center">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-6 py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
            >
              Voir toutes les études de cas
              <IconArrowRight size={16} stroke={2} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- Processus en 3 étapes ---------- */}
      <section className="border-y border-line/70 bg-panel/30 py-24">
        <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title="Un processus d'ingénieur, transparent de bout en bout"
            />
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
            {PROCESS_STEPS.map((step, i) => (
              <Reveal key={step.number} delay={i * 0.12}>
                <SpotlightCard className="bg-night">
                  <div className="relative p-8">
                    <span className="absolute right-7 top-6 font-display text-5xl font-bold text-line/80">
                      {step.number}
                    </span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-flame/10 border border-flame/30 text-flame">
                      <step.icon size={22} stroke={1.7} />
                    </span>
                    <h3 className="mt-6 font-display text-xl font-bold text-paper">{step.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-mist">{step.description}</p>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Aperçu des services — grille Bento (pattern Features 8) ---------- */}
      <section className="py-24">
        <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal>
            <SectionHeading
              eyebrow="Services"
              title="Quatre pôles d'expertise complémentaires"
              description="De l'automatisation d'un processus unique à la construction complète de votre SaaS — avec le même niveau d'exigence."
            />
          </Reveal>

          <div className="mt-14 grid gap-6 lg:grid-cols-6">
            {SERVICE_POLES.map((pole, i) => {
              const Icon = SERVICE_ICONS[i];
              return (
                <Reveal
                  key={pole.id}
                  delay={i * 0.08}
                  className={cn(
                    i === 0 && "lg:col-span-4",
                    i === 1 && "lg:col-span-2",
                    i === 2 && "lg:col-span-2",
                    i === 3 && "lg:col-span-4"
                  )}
                >
                  <Link href={`/services/${pole.id}`} className="block h-full" aria-label={`${pole.title} — détails du service`}>
                    <SpotlightCard>
                      <div className="flex h-full flex-col p-7">
                        <div className="flex items-center gap-4">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-flame/10 border border-flame/30 text-flame transition-transform group-hover:scale-110">
                            <Icon size={22} stroke={1.7} />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-bold leading-snug text-paper group-hover:text-flame">
                              {pole.title}
                            </h3>
                            <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-honey/80">
                              {pole.tagline}
                            </p>
                          </div>
                        </div>
                        <p className={cn("mt-4 flex-1 text-sm leading-relaxed text-mist", i % 2 === 0 ? "" : "line-clamp-3")}>
                          {pole.description.slice(0, i % 2 === 0 ? 200 : 120)}…
                        </p>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-flame">
                          En savoir plus
                          <IconArrowRight
                            size={15}
                            stroke={2}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </span>
                      </div>
                    </SpotlightCard>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Témoignages ---------- */}
      <section className="border-y border-line/70 bg-panel/30 py-24">
        <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal>
            <SectionHeading
              eyebrow="Témoignages"
              title="Ce que disent les clients"
              description="Des PME, des écoles et des institutions qui mesurent aujourd'hui le temps gagné."
            />
          </Reveal>

          <div className="mt-14 grid gap-6 sm:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.08}>
                <SpotlightCard as="figure" className="bg-night">
                  <div className="flex h-full flex-col p-8">
                    <IconQuote size={28} stroke={1.5} className="text-flame/60" />
                    <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-paper/90">
                      « {t.quote} »
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-flame font-display text-sm font-bold text-night">
                        {t.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-paper">{t.name}</p>
                        <p className="text-xs text-mist">{t.role}</p>
                      </div>
                    </figcaption>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="py-24">
        <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal>
            <SectionHeading
              eyebrow="FAQ"
              title="Questions fréquentes"
              description="Délais, tarifs, maintenance, intégrations IA — tout ce qu'on me demande le plus souvent."
            />
          </Reveal>
          <Reveal className="mt-12">
            <FaqAccordion />
          </Reveal>
        </div>
      </section>

      {/* ---------- CTA final ---------- */}
      <section className="pb-24">
        <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] border border-flame/25 bg-panel px-8 py-16 text-center sm:px-16">
              <div className="absolute inset-0" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm font-medium text-green-700 dark:text-green-300">
                  <span className="h-2 w-2 rounded-full bg-green-500 pulse-dot dark:bg-green-400" />
                  {OWNER.availability}
                </span>
                <h2 className="mx-auto mt-6 max-w-2xl font-display text-4xl font-bold tracking-tight text-paper sm:text-5xl">
                  Prêt à automatiser votre activité ?
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-mist">
                  Un appel de 30 minutes suffit pour auditer votre besoin, estimer le ROI et vous
                  proposer un plan concret. Gratuit, sans engagement.
                </p>
                <div className="mt-9 flex flex-wrap justify-center gap-4">
                  <LiquidGlassButton href="/contact?intent=call" size="lg">
                    <IconCalendarPlus size={18} stroke={2} />
                    Réserver un appel gratuit
                  </LiquidGlassButton>
                  <LiquidGlassButton href="/services" size="lg" variant="glass">
                    Voir les packs & tarifs
                  </LiquidGlassButton>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
