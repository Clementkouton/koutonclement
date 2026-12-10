import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight, IconCalendarEvent, IconUsersGroup, IconClock } from "@tabler/icons-react";
import { formations, formationPricing } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

export const metadata: Metadata = {
  title: "Nos formations",
  description:
    "Les 4 formations Webgiverse : IA pour équipes, Claude, Claude Code et Microsoft Copilot. Sessions mensuelles en présentiel (Cotonou) ou en remote, tarifs en FCFA.",
};

export default function FormationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Formations"
        title="Quatre parcours pour faire passer vos équipes à l'IA."
        description="70 % de pratique sur vos tâches réelles, 30 % de théorie. Chaque participant repart avec des livrables utilisables dès le lendemain : prompts, modèles, chartes. Sessions mensuelles, en présentiel au Bénin ou en remote."
        secondaryCta={{ label: "Demander une session intra-entreprise", href: "/contact" }}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-5 md:grid-cols-2">
            {formations.map((formation) => {
              const pricing = formationPricing[formation.slug];
              return (
                <article key={formation.slug} className="flex flex-col rounded-2xl border border-line bg-surface p-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1">
                      <IconClock className="h-3.5 w-3.5" />
                      {formation.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1">
                      <IconUsersGroup className="h-3.5 w-3.5" />
                      {formation.level}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1">
                      {formation.format}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-foreground">
                    {formation.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{formation.description}</p>
                  <div className="mt-4 rounded-xl border border-line bg-background px-4 py-3">
                    <p className="text-xs text-muted">Programme</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formation.program.length} modules — {formation.program.map((m) => m.module).join(" · ")}
                    </p>
                  </div>
                  {pricing ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric">
                        {pricing.price}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1 text-xs font-medium text-muted">
                        <IconCalendarEvent className="h-3.5 w-3.5" />
                        {pricing.nextSession}
                      </span>
                    </div>
                  ) : null}
                  <p className="mt-4 text-xs text-muted">Pour : {formation.audience}</p>
                  <Link
                    href={`/formations/${formation.slug}`}
                    className="mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-electric transition-colors hover:text-electric-hover"
                  >
                    Programme détaillé et inscription
                    <IconArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>

          <div className="mt-10 rounded-2xl border border-line bg-background p-7">
            <h2 className="font-display text-lg font-bold text-foreground">Sessions intra-entreprise</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
              Pour former une équipe entière, nous venons chez vous (Cotonou, Abomey-Calavi, Lokossa) ou animons la
              session en visioconférence : groupe de 8 à 12 participants, cas d&apos;usage construits sur vos outils
              réels, tarification groupe dégressive (voir chaque formation). Un devis est envoyé sous 48 heures après
              votre demande.
            </p>
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
