import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { caseStudies } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

export const metadata: Metadata = {
  title: "Nos projets",
  description:
    "Études de cas Webgiverse : plateformes SaaS, assistants IA, automatisations et audits de sécurité livrés et en production, avec leurs métriques mesurées.",
};

export default function ProjetsPage() {
  return (
    <>
      <PageHero
        eyebrow="Réalisations"
        title="Des projets réels, des métriques réelles."
        description="Chaque projet présenté ici est en production chez un client. Les chiffres sont mesurés après le lancement, pas imaginés pour le portfolio."
        secondaryCta={{ label: "Discuter de votre projet", href: "/contact" }}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-6 md:grid-cols-2">
            {caseStudies.map((study) => (
              <Link
                key={study.slug}
                href={`/projets/${study.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-7 transition-colors hover:border-electric"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-violet-soft px-3 py-1 text-xs font-semibold text-violet">
                    {study.category}
                  </span>
                  <span className="text-xs font-medium text-muted">{study.year}</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-bold leading-snug text-foreground">{study.title}</h2>
                <p className="mt-1 text-xs font-medium text-muted">Client : {study.clientName}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{study.summary}</p>

                <dl className="mt-5 grid gap-3 rounded-xl border border-line bg-background p-4 sm:grid-cols-3">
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

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-electric">
                  Lire l&apos;étude de cas complète
                  <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-line bg-surface p-8 text-center">
            <h2 className="font-display text-xl font-bold text-foreground">Et le suivant, c&apos;est le vôtre ?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Ces projets ont tous commencé par le même geste : un audit de cadrage gratuit de 45 minutes. Réservez le
              vôtre et repartez avec une proposition chiffrée, même si vous travaillez ensuite avec une autre équipe.
            </p>
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
