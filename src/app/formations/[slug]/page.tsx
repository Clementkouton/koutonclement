import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IconCircleCheck, IconClock, IconMapPin, IconUsers, IconGauge } from "@tabler/icons-react";
import { formations, formationPricing, formationDetails } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

type FormationPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return formations.map((formation) => ({ slug: formation.slug }));
}

export async function generateMetadata({ params }: FormationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const formation = formations.find((item) => item.slug === slug);
  if (!formation) {
    return { title: "Formation introuvable" };
  }
  return {
    title: formation.title,
    description: formation.description,
  };
}

export default async function FormationPage({ params }: FormationPageProps) {
  const { slug } = await params;
  const formation = formations.find((item) => item.slug === slug);
  if (!formation) {
    notFound();
  }

  const metaItems = [
    { icon: IconClock, label: "Durée", value: formation.duration },
    { icon: IconMapPin, label: "Format", value: formation.format },
    { icon: IconGauge, label: "Niveau", value: formation.level },
    { icon: IconUsers, label: "Public", value: formation.audience },
  ];

  return (
    <>
      <PageHero
        eyebrow="Formation"
        title={formation.title}
        description={formation.description}
        breadcrumb={[{ label: "Toutes les formations", href: "/formations" }, { label: formation.title, href: `/formations/${formation.slug}` }]}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metaItems.map((item) => (
              <div key={item.label} className="rounded-2xl border border-line bg-surface p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-electric-soft text-electric">
                  <item.icon className="h-5 w-5" />
                </span>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">{item.label}</p>
                <p className="mt-1 text-sm font-bold leading-snug text-foreground">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Programme détaillé</h2>
              <div className="mt-6 space-y-5">
                {formation.program.map((module, index) => (
                  <div key={module.module} className="rounded-2xl border border-line bg-surface p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-lg font-bold text-foreground">
                        <span className="mr-2 text-electric">{String(index + 1).padStart(2, "0")}.</span>
                        {module.module}
                      </h3>
                      <span className="rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric">
                        {module.duration}
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {module.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm text-muted">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet" aria-hidden="true"></span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h3 className="font-display text-lg font-bold text-foreground">À l&apos;issue de la formation</h3>
                <ul className="mt-4 space-y-3">
                  {formation.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-3">
                      <IconCircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                      <span className="text-sm leading-relaxed text-foreground">{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-2xl border border-electric bg-surface p-6 ring-1 ring-electric">
                <h3 className="font-display text-lg font-bold text-foreground">Tarif et prochaine session</h3>
                {(() => {
                  const pricing = formationPricing[formation.slug];
                  if (!pricing) return null;
                  return (
                    <>
                      <p className="mt-3 font-display text-xl font-bold text-electric">{pricing.price}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{pricing.groupPrice}</p>
                      <p className="mt-3 rounded-xl bg-electric-soft px-3.5 py-2.5 text-xs font-semibold text-electric">
                        {pricing.nextSession}
                      </p>
                      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">Inclus dans le tarif</p>
                      <ul className="mt-2 space-y-2">
                        {pricing.includes.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-sm text-muted">
                            <IconCircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </>
                  );
                })()}
              </div>

              <div className="mt-6 rounded-2xl border border-line bg-surface p-6">
                <h3 className="font-display text-lg font-bold text-foreground">Prérequis</h3>
                <ul className="mt-4 space-y-2.5">
                  {(formationDetails[formation.slug]?.prerequis ?? []).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>

                <h3 className="mt-6 font-display text-lg font-bold text-foreground">Format pédagogique</h3>
                <ul className="mt-4 space-y-3">
                  {(formationDetails[formation.slug]?.format ?? []).map((mode) => (
                    <li key={mode.mode} className="rounded-xl border border-line bg-background px-4 py-3">
                      <p className="text-sm font-bold text-foreground">{mode.mode}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{mode.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-2xl bg-navy p-6 text-navy-foreground">
                <h3 className="font-display text-lg font-bold text-white">Organisation pratique</h3>
                <ul className="mt-4 space-y-3 text-sm text-navy-muted">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Groupes de 6 à 15 participants pour garantir la pratique individuelle.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Exercices réalisés sur vos documents et outils réels, pas sur des exemples génériques.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Supports et bibliothèque de prompts remis à chaque participant à la fin de la session.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Devis en 48h : indiquez le nombre de participants et le format souhaité via le formulaire de contact.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
