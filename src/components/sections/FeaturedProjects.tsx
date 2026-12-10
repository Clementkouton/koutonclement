import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { caseStudies } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

export function FeaturedProjects() {
  const featured = caseStudies.filter((study) => study.featured).slice(0, 4);

  return (
    <section className="border-b border-line bg-background py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            align="left"
            eyebrow="Réalisations"
            title="Des produits en production, pas des maquettes."
            description="Chaque projet ci-dessous tourne aujourd'hui pour un client réel, avec des métriques mesurées après le lancement."
          />
          <Link
            href="/projets"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-electric hover:text-electric"
          >
            Tous les projets
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {featured.map((study) => (
            <article
              key={study.slug}
              className="group flex flex-col rounded-2xl border border-line bg-surface p-7 transition-all hover:border-electric hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric">
                  {study.category}
                </span>
                <span className="text-xs font-medium text-muted">{study.year}</span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold leading-snug text-foreground">{study.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{study.summary}</p>

              <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-line bg-background p-4">
                {Object.entries(study.metrics).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] leading-tight text-muted">{label}</dt>
                    <dd className="mt-1 font-display text-lg font-bold text-electric">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {study.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-line bg-background px-2.5 py-1 text-[11px] font-medium text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
