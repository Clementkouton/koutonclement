import Link from "next/link";
import { IconArrowRight, IconMail } from "@tabler/icons-react";
import { siteConfig } from "@/content/site";

export function CtaCard() {
  return (
    <section className="py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="rounded-3xl bg-navy px-6 py-14 text-center sm:px-12">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">
            Prêt à passer à l&apos;action ?
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Réservez votre audit gratuit de 45 minutes.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-navy-muted">
            Nous cartographions vos processus, identifions les automatisations à plus fort gain et vous repartez avec
            une proposition chiffrée. Sans engagement, que vous travailliez avec nous ensuite ou non.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              {siteConfig.cta.primary}
              <IconArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`mailto:${siteConfig.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-surface px-7 py-3 text-sm font-semibold text-white transition-colors hover:border-electric"
            >
              <IconMail className="h-4 w-4 text-electric" />
              {siteConfig.email}
            </Link>
          </div>

          <p className="mt-6 text-xs text-navy-muted">
            Réponse personnelle de {siteConfig.founder.name} sous 24 heures ouvrées — {siteConfig.coverage}
          </p>
        </div>
      </div>
    </section>
  );
}
