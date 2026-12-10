import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight, IconTargetArrow } from "@tabler/icons-react";
import { secteurs } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

export const metadata: Metadata = {
  title: "Nos secteurs",
  description:
    "Les 9 secteurs couverts par Webgiverse : private equity, assurance, finance, BTP, retail, santé, énergie, éditeurs de logiciels et cabinets de conseil. Contraintes, solutions et KPIs sectoriels.",
};

export default function SecteursPage() {
  return (
    <>
      <PageHero
        eyebrow="Secteurs"
        title="Nous connaissons vos contraintes métier."
        description="Chaque secteur a ses données sensibles, ses deadlines et ses réglementations. Nous ne vendons pas la même solution à tout le monde : les pages ci-dessous détaillent les défis, les réponses et les indicateurs sectoriels."
        secondaryCta={{ label: "Parler de votre secteur", href: "/contact" }}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {secteurs.map((secteur) => (
              <Link
                key={secteur.slug}
                href={`/secteurs/${secteur.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-electric"
              >
                <h2 className="font-display text-lg font-bold tracking-tight text-foreground">{secteur.name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{secteur.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {secteur.kpis.slice(0, 2).map((kpi) => (
                    <li key={kpi} className="flex items-start gap-2 text-xs font-medium text-foreground">
                      <IconTargetArrow className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" />
                      {kpi}
                    </li>
                  ))}
                </ul>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-electric">
                  Le plan d'action sectoriel
                  <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-line bg-surface p-7 text-center">
            <h2 className="font-display text-lg font-bold text-foreground">Votre secteur n&apos;est pas listé ?</h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              Ces 9 secteurs sont ceux où nous avons déjà livré des projets, mais la méthode s&apos;applique partout où
              il y a des processus répétitifs et des documents à traiter. Décrivez votre contexte : nous vous
              répondrons sous 24 heures ouvrées avec une première analyse honnête — y compris pour vous dire que
              l&apos;IA n&apos;est pas la bonne réponse.
            </p>
          </div>
        </div>
      </section>

      <CtaCard />
    </>
  );
}
