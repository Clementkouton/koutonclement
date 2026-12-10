import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconAlertTriangle, IconBulb, IconTrendingUp, IconArrowRight, IconShieldLock, IconTargetArrow } from "@tabler/icons-react";
import { secteurs, caseStudies, secteurDetails, type CaseStudy } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

/* Un exemple de projet livré par secteur, quand il existe réellement dans le portfolio. */
const caseStudyBySecteur: Record<string, string> = {
  "private-equity": "assistant-rag-documentaire",
  retail: "bot-whatsapp-leads",
  "conseil-services": "assistant-rag-documentaire",
  "editeurs-logiciels": "stagetrack",
};

type SecteurPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return secteurs.map((secteur) => ({ slug: secteur.slug }));
}

export async function generateMetadata({ params }: SecteurPageProps): Promise<Metadata> {
  const { slug } = await params;
  const secteur = secteurs.find((item) => item.slug === slug);
  if (!secteur) {
    return { title: "Secteur introuvable" };
  }
  return {
    title: `${secteur.name} — Solutions IA et web`,
    description: secteur.description,
  };
}

export default async function SecteurPage({ params }: SecteurPageProps) {
  const { slug } = await params;
  const secteur = secteurs.find((item) => item.slug === slug);
  if (!secteur) {
    notFound();
  }

  const exemple: CaseStudy | undefined = caseStudies.find(
    (study) => study.slug === caseStudyBySecteur[secteur.slug]
  );

  return (
    <>
      <PageHero
        eyebrow="Secteur"
        title={secteur.name}
        description={secteur.description}
        breadcrumb={[{ label: "Tous les secteurs", href: "/secteurs" }, { label: secteur.name, href: `/secteurs/${secteur.slug}` }]}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-7">
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-foreground">
                <IconAlertTriangle className="h-5 w-5 text-warning" />
                Vos défis actuels
              </h2>
              <ul className="mt-5 space-y-3.5">
                {secteur.challenges.map((challenge) => (
                  <li key={challenge} className="flex items-start gap-3 rounded-xl bg-background px-4 py-3 text-sm text-foreground">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-warning" aria-hidden="true"></span>
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-7">
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-foreground">
                <IconBulb className="h-5 w-5 text-electric" />
                Ce que Webgiverse déploie
              </h2>
              <ul className="mt-5 space-y-3.5">
                {secteur.solutions.map((solution) => (
                  <li key={solution} className="flex items-start gap-3 rounded-xl bg-background px-4 py-3 text-sm text-foreground">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    {solution}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 rounded-2xl bg-navy p-8 text-navy-foreground">
            <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-white">
              <IconTrendingUp className="h-5 w-5 text-electric" />
              Résultats mesurés dans votre secteur
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {secteur.kpis.map((kpi) => (
                <div key={kpi} className="rounded-xl border border-[#1E293B] bg-surface px-5 py-4">
                  <p className="font-display text-base font-bold leading-snug text-white">{kpi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {(() => {
        const detail = secteurDetails[secteur.slug];
        if (!detail) return null;
        return (
          <section className="border-t border-line py-14 lg:py-16">
            <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
              {/* 4 cas d'usage concrets, prêts à déployer */}
              <h2 className="font-display text-xl font-bold text-foreground">4 cas d&apos;usage IA prêts à déployer</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                Ces cas d&apos;usage partent de vos processus réels et se déploient en 2 à 4 semaines chacun, avec le
                temps gagné estimé avant démarrage et mesuré après.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {detail.useCases.map((useCase) => (
                  <div key={useCase.title} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
                    <h3 className="font-display text-base font-bold leading-snug text-foreground">{useCase.title}</h3>
                    <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-success-soft px-3 py-1.5 text-xs font-bold text-success">
                      <IconTargetArrow className="h-3.5 w-3.5" />
                      {useCase.gain}
                    </p>
                  </div>
                ))}
              </div>

              {/* Outils intégrés */}
              <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                <div className="rounded-2xl border border-line bg-surface p-6">
                  <h3 className="font-display text-lg font-bold text-foreground">Outils que nous intégrons dans ce secteur</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {detail.tools.map((tool) => (
                      <span key={tool} className="rounded-full border border-line bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground">
                        {tool}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Vous gardez vos outils actuels : nous les connectons plutôt que de vous imposer un remplacement.
                  </p>
                </div>

                {/* Garanties de conformité */}
                <div className="rounded-2xl bg-navy-deep p-6 text-navy-foreground">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                    <IconShieldLock className="h-5 w-5 text-electric" />
                    Conformité RGPD &amp; sécurité
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {detail.compliance.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-navy-muted">
                        <IconShieldLock className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {exemple ? (
        <section className="border-t border-line bg-surface py-14">
          <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
            <h2 className="font-display text-xl font-bold text-foreground">Un exemple livré, mesuré, en production</h2>
            <div className="mt-6 rounded-2xl border border-line bg-background p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                <span className="rounded-full bg-electric-soft px-3 py-1 font-semibold text-electric">{exemple.category}</span>
                <span className="rounded-full border border-line px-3 py-1">{exemple.year}</span>
                <span className="rounded-full border border-line px-3 py-1">{exemple.clientName}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-foreground">{exemple.title}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{exemple.summary}</p>
              <dl className="mt-5 flex flex-wrap gap-6">
                {Object.entries(exemple.metrics).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="mt-0.5 font-display text-lg font-bold text-electric">{value}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/projets"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-electric transition-colors hover:text-electric-hover"
              >
                Voir toute la réalisations du portfolio
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <CtaCard />
    </>
  );
}
