import Link from "next/link";
import { IconArrowRight, IconCircleCheck } from "@tabler/icons-react";
import { pricingPlans, guarantees } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

/* Section offres du template d'accueil : trois formules + bandeau de garanties.
   Aplats uniquement, aucune image externe. */

export function PricingPlans() {
  return (
    <section className="border-b border-line bg-surface py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="Offres"
          title="Trois façons de travailler ensemble."
          description="Nous facturons au périmètre, jamais à l'heure. Chaque offre démarre par un audit gratuit de 45 minutes — c'est ensuite que les formats divergent."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-2xl border p-7 ${
                plan.highlighted ? "border-electric bg-background shadow-lg ring-1 ring-electric" : "border-line bg-background"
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
                    <IconCircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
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
          Tarifs indicatifs en FCFA pour le marché béninois ; devis internationaux en USD ou EUR. Chaque proposition
          reste valable 60 jours après l&apos;audit.
        </p>
      </div>
    </section>
  );
}

export function Guarantees() {
  return (
    <section className="border-b border-line bg-navy-deep py-14 text-navy-foreground">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((guarantee) => (
            <div key={guarantee.title} className="flex gap-3.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-electric">
                <IconCircleCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">{guarantee.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-navy-muted">{guarantee.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
