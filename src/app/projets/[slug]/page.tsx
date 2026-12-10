import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconBuildingSkyscraper,
  IconCircleCheck,
  IconShieldLock,
  IconTargetArrow,
  IconTrendingUp,
  IconApi,
} from "@tabler/icons-react";
import { caseStudies } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { ProjectPreview } from "@/components/case-studies/ProjectPreview";
import { CtaCard } from "@/components/sections/CtaCard";

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) {
    return { title: "Étude de cas introuvable" };
  }
  return {
    title: study.title,
    description: study.summary,
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) {
    notFound();
  }

  const others = caseStudies.filter((item) => item.slug !== study.slug).slice(0, 2);

  return (
    <>
      <PageHero
        eyebrow="Étude de cas"
        title={study.title}
        description={study.summary}
        breadcrumb={[
          { label: "Projets", href: "/projets" },
          { label: study.title, href: `/projets/${study.slug}` },
        ]}
      />

      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-[1600px] gap-4 px-6 py-6 sm:grid-cols-3 sm:px-10 lg:px-16">
          {Object.entries(study.metrics).map(([label, value]) => (
            <div key={label} className="rounded-xl border border-line bg-background px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
              <p className="mt-1 font-display text-xl font-bold text-electric">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-12">
              {/* Contexte & problème initial */}
              <div>
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold text-foreground">
                  <IconAlertTriangle className="h-6 w-6 text-warning" />
                  Contexte &amp; problème initial
                </h2>
                <p className="mt-4 text-base leading-relaxed text-muted">{study.context}</p>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-line bg-surface px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Client</dt>
                    <dd className="mt-1 text-sm font-bold text-foreground">{study.clientName}</dd>
                  </div>
                  <div className="rounded-xl border border-line bg-surface px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Domaine · Année</dt>
                    <dd className="mt-1 text-sm font-bold text-foreground">
                      {study.category} · {study.year}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Architecture technique */}
              <div>
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold text-foreground">
                  <IconApi className="h-6 w-6 text-electric" />
                  Architecture technique déployée
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {study.architecture.map((item) => (
                    <li key={item} className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-foreground">
                      <IconCircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  {study.stack.map((tech) => (
                    <span key={tech} className="rounded-full border border-line bg-background px-3 py-1 text-xs font-semibold text-muted">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Défis de sécurité & performance */}
              <div className="rounded-2xl bg-navy-deep p-7 text-navy-foreground">
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold text-white">
                  <IconShieldLock className="h-6 w-6 text-electric" />
                  Défis de sécurité &amp; performance résolus
                </h2>
                <ul className="mt-5 space-y-3">
                  {study.security.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-navy-muted">
                      <IconShieldLock className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Résultats mesurés */}
              <div>
                <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold text-foreground">
                  <IconTrendingUp className="h-6 w-6 text-success" />
                  Résultats mesurés post-lancement
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {study.results.map((item) => (
                    <li key={item} className="flex items-start gap-3 rounded-xl bg-success-soft px-4 py-3 text-sm text-foreground">
                      <IconTargetArrow className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Colonne latérale : aperçu interactif + navigation */}
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-electric">Aperçu interactif</p>
                <ProjectPreview variant={study.preview} />
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Maquette interactive miniature : survolez les éléments — les comportements réels de l&apos;interface
                  livrée (hover, citations sourcées, scoring) y sont reproduits en HTML/CSS, sans image.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-6">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
                  <IconBuildingSkyscraper className="h-5 w-5 text-electric" />
                  Envie du même résultat ?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Nous partons toujours d&apos;un audit de cadrage gratuit : votre contexte, votre périmètre, un devis
                  détaillé valable 60 jours.
                </p>
                <Link
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Demander un audit gratuit
                  <IconArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Autres études de cas */}
          <div className="mt-14 border-t border-line pt-10">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-foreground">Autres études de cas</h2>
              <Link href="/projets" className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:text-electric-hover">
                <IconArrowLeft className="h-4 w-4" />
                Tous les projets
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {others.map((item) => (
                <Link
                  key={item.slug}
                  href={`/projets/${item.slug}`}
                  className="group rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-electric"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-muted">
                    <span className="rounded-full bg-electric-soft px-2.5 py-1 font-semibold text-electric">{item.category}</span>
                    <span>{item.year}</span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-foreground">{item.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{item.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-electric">
                    Lire l&apos;étude
                    <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
