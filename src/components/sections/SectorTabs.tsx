"use client";

import { useState } from "react";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { secteurs } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

export function SectorTabs() {
  const [activeSlug, setActiveSlug] = useState(secteurs[0].slug);
  const active = secteurs.find((secteur) => secteur.slug === activeSlug) ?? secteurs[0];

  return (
    <section className="border-b border-line bg-surface py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="Par secteur"
          title="Nous connaissons vos contraintes métier."
          description="Chaque secteur a ses données sensibles, ses deadlines et ses réglementations. Nos solutions sont calibrées secteur par secteur."
        />

        <div className="mt-10 flex flex-wrap justify-center gap-2">
          {secteurs.map((secteur) => (
            <button
              key={secteur.slug}
              type="button"
              onClick={() => setActiveSlug(secteur.slug)}
              aria-pressed={activeSlug === secteur.slug}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                activeSlug === secteur.slug
                  ? "bg-[#1D4ED8] text-white"
                  : "border border-line bg-background text-muted hover:border-electric hover:text-electric"
              }`}
            >
              {secteur.name}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-line bg-background p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-2xl font-bold text-foreground">{active.name}</h3>
            <Link
              href={`/secteurs/${active.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric transition-colors hover:text-electric-hover"
            >
              Page détaillée
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{active.description}</p>

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-wider text-warning">
                Vos défis
              </p>
              <ul className="mt-3 space-y-2.5">
                {active.challenges.map((challenge) => (
                  <li key={challenge} className="flex items-start gap-2.5 text-sm text-muted">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-warning" aria-hidden="true"></span>
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-wider text-electric">
                Nos solutions
              </p>
              <ul className="mt-3 space-y-2.5">
                {active.solutions.map((solution) => (
                  <li key={solution} className="flex items-start gap-2.5 text-sm text-muted">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    {solution}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-2 border-t border-line pt-6">
            {active.kpis.map((kpi) => (
              <span
                key={kpi}
                className="rounded-full bg-success-soft px-3.5 py-1.5 text-xs font-bold text-success"
              >
                {kpi}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
