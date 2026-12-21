import type { Metadata } from "next";
import Link from "next/link";
import {
  IconRobot,
  IconMessageChatbot,
  IconCode,
  IconShieldLock,
  IconCheck,
  IconArrowUpRight,
  IconClock,
  IconTool,
} from "@tabler/icons-react";
import { SERVICE_POLES } from "@/lib/content";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";
import { getSessionPayload } from "@/lib/auth";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services & Tarifs",
  description:
    "Développement Web & Architecture SaaS, automatisation IA & workflows métiers, assistants virtuels & chatbots IA, audit & sécurité des applications web. Détails, délais et tarifs sur chaque page service.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services & Tarifs — Clément Labs",
    description:
      "SaaS sur mesure, automatisation IA, assistants virtuels et audit sécurité — délais, process et tarifs transparents.",
    type: "website",
    url: `${SITE_URL}/services`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Services & Tarifs — Clément Labs",
    description: "SaaS, automatisation IA, assistants virtuels, audit sécurité — tarifs transparents.",
  },
};

const POLE_ICONS = [IconCode, IconRobot, IconMessageChatbot, IconShieldLock];

export default async function ServicesPage() {
  const session = await getSessionPayload();

  return (
    <div className="pt-32 pb-24">
      <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        <Reveal>
          <SectionHeading
            eyebrow="Services & Tarifs"
            title="Un partenaire d'ingénierie, pas juste un prestataire"
            description="Chaque pôle est livré avec des artefacts concrets : workflows documentés, code TypeScript propre, design system complet. Prix transparents — paiement SasPay en ligne ou devis sur rendez-vous."
          />
        </Reveal>

        {/* ---------- 4 services détaillés ---------- */}
        <div className="mt-16 space-y-6">
          {SERVICE_POLES.map((pole, i) => {
            const Icon = POLE_ICONS[i];
            return (
              <Reveal key={pole.id} delay={0.05}>
                <div
                  id={pole.id}
                  className="glow-card scroll-mt-28 grid gap-8 rounded-3xl border border-line bg-panel p-8 lg:grid-cols-[auto_1.2fr_1fr] lg:p-10"
                >
                  {/* Icône + titre + promesse */}
                  <div className="flex items-start gap-5 lg:w-60 lg:flex-col">
                    <Link
                      href={`/services/${pole.id}`}
                      aria-label={`Consulter les détails du service : ${pole.title}`}
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-flame/10 border border-flame/30 text-flame transition-colors hover:border-flame/60"
                    >
                      <Icon size={26} stroke={1.6} />
                    </Link>
                    <div>
                      <h2 className="font-display text-xl font-bold text-paper">
                        <Link
                          href={`/services/${pole.id}`}
                          className="transition-colors hover:text-flame"
                        >
                          {pole.title}
                        </Link>
                      </h2>
                      <p className="mt-1.5 text-sm font-medium text-honey/90">{pole.tagline}</p>
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-night px-3 py-1 text-xs text-mist">
                        <IconClock size={13} stroke={1.8} className="text-flame" />
                        {pole.deliveryTime}
                      </p>
                    </div>
                  </div>

                  {/* Description + livrables */}
                  <div className="space-y-5 lg:pt-1">
                    <p className="text-sm leading-relaxed text-mist">{pole.description}</p>
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-paper/80">
                        Livrables concrets
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {pole.deliverables.slice(0, 4).map((d) => (
                          <li key={d} className="flex gap-2.5 text-sm text-paper/90">
                            <IconCheck size={15} stroke={2.2} className="mt-0.5 shrink-0 text-flame" />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Prix + outils + CTA détails */}
                  <div className="flex flex-col justify-between gap-5 lg:pt-1">
                    <div className="space-y-5">
                      <div className="rounded-2xl border border-flame/25 bg-panel px-5 py-4">
                        <p className="font-display text-lg font-bold text-flame">{pole.price.amountLabel}</p>
                        <p className="mt-1 text-xs leading-relaxed text-mist">{pole.price.note}</p>
                      </div>
                      <div>
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-paper/80">
                          <IconTool size={13} stroke={1.8} />
                          Outils utilisés
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {pole.tools.map((t) => (
                            <span
                              key={t}
                              className="rounded-md border border-line bg-night px-2.5 py-1 text-[11px] text-mist"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Link
                      href={`/services/${pole.id}`}
                      className="inline-flex w-fit items-center gap-2 rounded-full bg-flame px-5 py-2.5 text-sm font-semibold text-night shadow-sm shadow-flame/25 transition-transform hover:scale-[1.03]"
                    >
                      Consulter les détails
                      <IconArrowUpRight size={15} stroke={2} />
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* ---------- Grille tarifaire ---------- */}
        <div className="mt-28">
          <Reveal>
            <SectionHeading
              eyebrow="Pricing"
              title="Des packs clairs, sans coût caché"
              description="Choisissez votre devise : le montant s'affiche instantanément. Souscription en ligne via SasPay (Mobile Money MTN / Moov / Celtiis, carte bancaire, crypto), ou appel de cadrage pour le sur mesure."
            />
          </Reveal>
          <Reveal className="mt-10">
            <PricingCards
              session={session ? { name: session.name, email: session.email } : null}
            />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
