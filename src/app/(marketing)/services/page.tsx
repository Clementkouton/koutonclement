import type { Metadata } from "next";
import {
  IconRobot,
  IconMessageChatbot,
  IconCode,
  IconPalette,
  IconCheck,
  IconTool,
} from "@tabler/icons-react";
import { SERVICE_POLES } from "@/lib/content";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";
import { getSessionPayload } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Services & Tarifs",
  description:
    "Automatisation IA & workflows, assistants virtuels WhatsApp/RAG, développement SaaS full-stack et design UI/UX. Packs dès 150 000 FCFA — paiement FCFA / USD / EUR.",
};

const POLE_ICONS = [IconRobot, IconMessageChatbot, IconCode, IconPalette];

export default async function ServicesPage() {
  const session = await getSessionPayload();

  return (
    <div className="pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Services & Tarifs"
            title="Un partenaire d'ingénierie, pas juste un prestataire"
            description="Chaque pôle est livré avec des artefacts concrets : workflows documentés, code TypeScript propre, design system complet. Prix transparents en trois devises."
          />
        </Reveal>

        {/* ---------- 4 pôles détaillés ---------- */}
        <div className="mt-16 space-y-6">
          {SERVICE_POLES.map((pole, i) => {
            const Icon = POLE_ICONS[i];
            return (
              <Reveal key={pole.id} delay={0.05}>
                <div
                  id={pole.id}
                  className="scroll-mt-28 grid gap-8 rounded-3xl border border-line bg-panel p-8 lg:grid-cols-[auto_1fr_1fr] lg:p-10"
                >
                  {/* Icône + titre */}
                  <div className="flex items-start gap-5 lg:w-64 lg:flex-col">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-flame/20 to-honey/10 border border-flame/30 text-flame">
                      <Icon size={26} stroke={1.6} />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-bold text-paper">{pole.title}</h2>
                      <p className="mt-1.5 text-sm font-medium text-honey/90">{pole.tagline}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm leading-relaxed text-mist lg:pt-1">{pole.description}</p>

                  {/* Livrables + outils */}
                  <div className="space-y-5 lg:pt-1">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-paper/80">
                        Livrables concrets
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {pole.deliverables.map((d) => (
                          <li key={d} className="flex gap-2.5 text-sm text-paper/90">
                            <IconCheck size={15} stroke={2.2} className="mt-0.5 shrink-0 text-flame" />
                            {d}
                          </li>
                        ))}
                      </ul>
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
              description="Choisissez votre devise : le montant s'affiche instantanément. Souscription en ligne via Chariow, ou appel de cadrage pour le sur mesure."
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
