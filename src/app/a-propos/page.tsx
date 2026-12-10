import type { Metadata } from "next";
import Link from "next/link";
import { IconMapPin, IconSchool, IconBriefcase, IconExternalLink, IconArrowRight } from "@tabler/icons-react";
import { siteConfig, caseStudies, companyStats, values, timeline } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Webgiverse, agence IA & Software fondée par KOUTON Clément, Ingénieur en Génie Logiciel (Master 2 GL, IFRI, Bénin). Bénin — remote international & local.",
};

export default function AProposPage() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="Une agence fondée par un ingénieur, pour des résultats concrets."
        description={siteConfig.founder.bio}
        secondaryCta={{ label: "Voir nos projets", href: "/projets" }}
      />

      <section className="border-b border-line bg-surface py-10">
        <div className="mx-auto grid max-w-[1600px] gap-4 px-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {companyStats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-background p-5">
              <p className="font-display text-2xl font-bold text-electric">{stat.value}</p>
              <p className="mt-1 text-sm font-bold text-foreground">{stat.label}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div className="rounded-2xl border border-line bg-surface p-8">
              <div className="flex items-start gap-5">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#1D4ED8] font-display text-2xl font-bold text-white">
                  KC
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">{siteConfig.founder.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-electric">{siteConfig.founder.role}</p>
                </div>
              </div>

              <ul className="mt-7 space-y-4">
                <li className="flex items-start gap-3 rounded-xl bg-background px-4 py-3.5">
                  <IconSchool className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Formation</p>
                    <p className="mt-0.5 text-sm text-muted">{siteConfig.founder.degree}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-background px-4 py-3.5">
                  <IconBriefcase className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Expertise</p>
                    <p className="mt-0.5 text-sm text-muted">
                      SaaS métiers, assistants IA et RAG, automatisation n8n, audits de sécurité OWASP. Plusieurs
                      plateformes en production, dont StageTrack, NexiRole, Ovyxora et FailleLab.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-background px-4 py-3.5">
                  <IconMapPin className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Localisation</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {siteConfig.cities.join(", ")}, Bénin — {siteConfig.coverage}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-background px-4 py-3.5">
                  <IconExternalLink className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
                  <div>
                    <p className="text-sm font-bold text-foreground">Portfolio</p>
                    <a
                      href={siteConfig.founder.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-sm text-electric transition-colors hover:text-electric-hover"
                    >
                      {siteConfig.founder.portfolio.replace("https://", "")}
                      <IconArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </li>
              </ul>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl bg-navy p-7 text-navy-foreground">
                <h3 className="font-display text-lg font-bold text-white">Notre conviction</h3>
                <p className="mt-3 text-sm leading-relaxed text-navy-muted">
                  L&apos;IA ne remplace pas votre expertise : elle la démultiplie. Un bon projet IA commence toujours
                  par un problème métier précis, se construit avec des outils éprouvés et se juge sur des chiffres.
                  Tout le reste n&apos;est que démonstration.
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-7">
                <h3 className="font-display text-lg font-bold text-foreground">Notre promesse</h3>
                <ul className="mt-4 space-y-3 text-sm text-muted">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Un devis détaillé par poste, sans coût caché après signature.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Des démonstrations hebdomadaires via le Portail Client, pas un silence de six semaines.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
                    Une documentation complète : vous pouvez changer de prestataire sans perdre votre produit.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Notre histoire</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            De la formation d&apos;ingénieur à l&apos;IFRI jusqu&apos;à l&apos;agence structurée : le parcours d&apos;une
            conviction — les outils qui travaillent 24h/24 doivent être livrés avec la rigueur d&apos;un ingénieur.
          </p>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {timeline.map((step, index) => (
              <li key={step.title} className="relative rounded-2xl border border-line bg-surface p-6">
                <span className="inline-flex h-8 items-center rounded-full bg-electric-soft px-3 text-xs font-bold text-electric">
                  {step.period}
                </span>
                <h3 className="mt-3 font-display text-base font-bold leading-snug text-foreground">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{step.detail}</p>
                {index < timeline.length - 1 ? (
                  <span className="absolute -right-3 top-10 hidden h-6 w-6 items-center justify-center rounded-full border border-line bg-background font-display text-xs font-bold text-electric lg:flex" aria-hidden="true">
                    {String(index + 2).padStart(2, "0")}
                  </span>
                ) : null}
              </li>
            ))}
          </ol>

          <h2 className="mt-16 font-display text-2xl font-bold text-foreground sm:text-3xl">Nos valeurs</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {values.map((value) => (
              <div key={value.title} className="rounded-2xl border border-line bg-background p-6">
                <h3 className="flex items-center gap-2.5 font-display text-base font-bold text-foreground">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{value.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Ce que nous avons déjà livré
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {caseStudies.slice(0, 4).map((study) => (
              <Link
                key={study.slug}
                href="/projets"
                className="rounded-2xl border border-line bg-background p-6 transition-all hover:border-electric hover:shadow-sm"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wide text-electric">
                  {study.category}
                </span>
                <h3 className="mt-2 font-display text-base font-bold leading-snug text-foreground">{study.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{study.summary.slice(0, 110)}...</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
