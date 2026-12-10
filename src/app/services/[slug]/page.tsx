import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconCircleCheck,
  IconArrowRight,
  IconListCheck,
  IconTargetArrow,
  IconPackage,
  IconChevronDown,
} from "@tabler/icons-react";
import { services, servicePricing, serviceDetails } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { ServiceIcon } from "@/components/icons";
import { CtaCard } from "@/components/sections/CtaCard";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) {
    return { title: "Service introuvable" };
  }
  return {
    title: service.name,
    description: service.description,
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) {
    notFound();
  }

  const otherServices = services.filter((item) => item.slug !== service.slug).slice(0, 3);
  const isElectric = service.accent === "electric";
  const pricing = servicePricing[service.slug];
  const details = serviceDetails[service.slug];

  return (
    <>
      <PageHero
        eyebrow="Service"
        title={service.name}
        description={service.tagline}
        breadcrumb={[{ label: "Tous les services", href: "/services" }, { label: service.name, href: `/services/${service.slug}` }]}
      />

      {pricing ? (
        <section className="border-b border-line bg-surface">
          <div className="mx-auto grid max-w-[1600px] gap-4 px-6 py-6 sm:grid-cols-3 sm:px-10 lg:px-16">
            <div className="rounded-xl border border-line bg-background px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tarif indicatif</p>
              <p className="mt-1 text-sm font-bold text-electric">{pricing.priceFrom}</p>
            </div>
            <div className="rounded-xl border border-line bg-background px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Durée typique</p>
              <p className="mt-1 text-sm font-bold text-foreground">{pricing.duration}</p>
            </div>
            <div className="rounded-xl border border-line bg-background px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Notre engagement</p>
              <p className="mt-1 text-sm font-bold text-foreground">{pricing.guarantee}</p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <span
                className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
                  isElectric ? "bg-electric-soft text-electric" : "bg-violet-soft text-violet"
                }`}
              >
                <ServiceIcon icon={service.icon} className="h-7 w-7" />
              </span>
              <h2 className="mt-6 font-display text-2xl font-bold text-foreground sm:text-3xl">
                Ce que nous faisons concrètement
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">{service.description}</p>

              <h3 className="mt-10 font-display text-xl font-bold text-foreground">Ce qui est inclus</h3>
              <ul className="mt-4 space-y-3">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3">
                    <IconCircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-10 font-display text-xl font-bold text-foreground">Cas d&apos;usage typiques</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.useCases.map((useCase) => (
                  <li key={useCase} className="flex items-start gap-2.5 rounded-xl bg-electric-soft px-4 py-3 text-sm text-foreground">
                    <IconTargetArrow className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                    {useCase}
                  </li>
                ))}
              </ul>

              {details ? (
                <>
                  {/* Stack technique */}
                  <h3 className="mt-10 font-display text-xl font-bold text-foreground">Stack technique utilisée</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {details.stack.map((tech) => (
                      <span key={tech} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    Des technologies éprouvées et documentées, choisies pour rester maintenables des années — jamais
                    de stack exotique qui verrouille votre produit.
                  </p>

                  {/* Tableau comparatif des formules */}
                  <h3 className="mt-10 font-display text-xl font-bold text-foreground">Formules et délais indicatifs</h3>
                  <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-line bg-surface text-[10px] font-bold uppercase tracking-wider text-muted">
                          <th className="px-4 py-3">Caractéristique</th>
                          {details.packs.map((pack) => (
                            <th key={pack.name} className="px-4 py-3">
                              {pack.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-line">
                          <th scope="row" className="px-4 py-3 text-xs font-semibold text-muted">Prix indicatif</th>
                          {details.packs.map((pack) => (
                            <td key={pack.name} className="px-4 py-3 font-bold text-electric">{pack.price}</td>
                          ))}
                        </tr>
                        <tr className="border-b border-line">
                          <th scope="row" className="px-4 py-3 text-xs font-semibold text-muted">Délai indicatif</th>
                          {details.packs.map((pack) => (
                            <td key={pack.name} className="px-4 py-3 font-semibold text-foreground">{pack.delay}</td>
                          ))}
                        </tr>
                        <tr className="border-b border-line">
                          <th scope="row" className="px-4 py-3 text-xs font-semibold text-muted">Pour qui</th>
                          {details.packs.map((pack) => (
                            <td key={pack.name} className="px-4 py-3 text-muted">{pack.pitch}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row" className="px-4 py-3 text-xs font-semibold text-muted">Inclus</th>
                          {details.packs.map((pack) => (
                            <td key={pack.name} className="px-4 py-3">
                              <ul className="space-y-1.5">
                                {pack.features.map((feature) => (
                                  <li key={feature} className="flex items-start gap-2 text-xs text-muted">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
                                    {feature}
                                  </li>
                                ))}
                              </ul>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* FAQ spécifique au service */}
                  <h3 className="mt-10 font-display text-xl font-bold text-foreground">Questions fréquentes sur ce service</h3>
                  <div className="mt-4 space-y-3">
                    {details.faq.map((item) => (
                      <details key={item.question} className="group rounded-xl border border-line bg-surface px-4 py-3.5 open:border-electric">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground">
                          {item.question}
                          <IconChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                        </summary>
                        <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
                      </details>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
                  <IconPackage className="h-5 w-5 text-electric" />
                  Vous recevez
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {service.deliverables.map((deliverable) => (
                    <li key={deliverable} className="flex items-start gap-2.5 text-sm text-muted">
                      <IconListCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet" />
                      {deliverable}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-navy p-6 text-navy-foreground">
                <h3 className="font-display text-lg font-bold text-white">Notre méthode</h3>
                <ol className="mt-4 space-y-4">
                  {service.process.map((processStep, index) => (
                    <li key={processStep.step} className="flex gap-3.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] font-display text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-white">{processStep.step}</p>
                        <p className="mt-1 text-xs leading-relaxed text-navy-muted">{processStep.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-14">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <h2 className="font-display text-xl font-bold text-foreground">Souvent combiné avec</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {otherServices.map((other) => (
              <Link
                key={other.slug}
                href={`/services/${other.slug}`}
                className="group rounded-xl border border-line bg-background p-5 transition-all hover:border-electric hover:shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-electric-soft text-electric">
                  <ServiceIcon icon={other.icon} />
                </span>
                <h3 className="mt-3 text-sm font-bold text-foreground">{other.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{other.tagline}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-electric">
                  Découvrir
                  <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
