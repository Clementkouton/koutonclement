import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { services, servicePricing, pricingPlans, siteConfig } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { ServiceIcon } from "@/components/icons";
import { CtaCard } from "@/components/sections/CtaCard";

export const metadata: Metadata = {
  title: "Nos services",
  description:
    "Les 12 services Webgiverse : développement SaaS, assistants IA et RAG, automatisation, audits de sécurité, agences n8n, Claude et OpenAI, coaching dirigeant. Tarifs indicatifs en FCFA.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Douze expertises, une seule exigence : du livré."
        description="Chaque service est vendu avec un périmètre écrit, un prix indicatif et des livrables nommés. Pas de forfait mystère : vous savez ce que vous achetez avant de signer."
        secondaryCta={{ label: "Comparer les offres", href: "#offres" }}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const pricing = servicePricing[service.slug];
              return (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-electric"
                >
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                      service.accent === "electric" ? "bg-electric-soft text-electric" : "bg-violet-soft text-violet"
                    }`}
                  >
                    <ServiceIcon icon={service.icon} className="h-5.5 w-5.5" />
                  </span>
                  <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-foreground">
                    {service.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{service.tagline}</p>
                  <ul className="mt-4 space-y-1.5">
                    {service.features.slice(0, 3).map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-xs text-muted">
                        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${service.accent === "electric" ? "bg-[#1D4ED8]" : "bg-violet"}`} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {pricing ? (
                      <>
                        <span className="rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric">
                          {pricing.priceFrom}
                        </span>
                        <span className="rounded-full border border-line bg-background px-3 py-1 text-xs font-medium text-muted">
                          {pricing.duration}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-electric">
                    Détails du service
                    <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="offres" className="border-t border-line bg-surface py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="flex flex-col items-center text-center">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">Offres</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Trois façons de travailler ensemble.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {siteConfig.name} facture au périmètre, jamais à l&apos;heure. Chaque offre démarre par le même audit
              gratuit — c&apos;est ensuite que les formats divergent.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {pricingPlans.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col rounded-2xl border p-7 ${
                  plan.highlighted
                    ? "border-electric bg-background shadow-lg ring-1 ring-electric"
                    : "border-line bg-background"
                }`}
              >
                {plan.highlighted ? (
                  <span className="mb-3 inline-flex w-fit rounded-full bg-[#1D4ED8] px-3 py-1 text-xs font-semibold text-white">
                    Le plus demandé
                  </span>
                ) : null}
                <h3 className="font-display text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="mt-3 font-display text-2xl font-bold text-electric">{plan.price}</p>
                <p className="mt-1 text-xs text-muted">{plan.priceNote}</p>
                <dl className="mt-4 space-y-1 text-xs text-muted">
                  <div className="flex gap-2">
                    <dt className="font-semibold text-foreground">Durée :</dt>
                    <dd>{plan.duration}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="font-semibold text-foreground">Pour :</dt>
                    <dd>{plan.audience}</dd>
                  </div>
                </dl>
                <ul className="mt-5 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.cta.href}
                  className={`mt-7 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? "bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                      : "border border-line bg-surface text-foreground hover:border-electric hover:text-electric"
                  }`}
                >
                  {plan.cta.label}
                  <IconArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-muted">
            Tarifs indicatifs en FCFA pour le marché béninois ; les devis internationaux sont établis en USD ou EUR.
            Chaque proposition reste valable 60 jours après l&apos;audit.
          </p>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
