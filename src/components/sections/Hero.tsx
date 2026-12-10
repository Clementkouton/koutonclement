import Link from "next/link";
import { IconArrowRight, IconCircleCheck, IconWorld } from "@tabler/icons-react";
import { siteConfig, techStack } from "@/content/site";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-background">
      <div className="w-full max-w-[1600px] mx-auto px-6 pb-16 pt-20 sm:px-10 lg:px-16 lg:pb-20 lg:pt-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-xs font-semibold text-muted">
            <IconWorld className="h-4 w-4 text-electric" />
            Agence IA &amp; Software — {siteConfig.coverage}
          </span>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Automatisez votre business et passez à l&apos;action avec l&apos;IA.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
            Webgiverse conçoit les assistants, les automatisations et les plateformes web qui travaillent pour vous
            24h/24. De l&apos;audit gratuit au déploiement, avec un Portail Client dédié pour suivre chaque étape.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              {siteConfig.cta.primary}
              <IconArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/projets"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-electric hover:text-electric"
            >
              {siteConfig.cta.secondary}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            {["Audit de cadrage gratuit", "Code 100 % à votre nom", "Support local & international"].map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <IconCircleCheck className="h-4 w-4 text-success" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line bg-surface py-5">
        <div className="relative overflow-hidden">
          <div className="flex w-max animate-marquee gap-3 pr-3">
            {[...techStack, ...techStack].map((tech, index) => (
              <span
                key={`${tech}-${index}`}
                className="inline-flex items-center rounded-full border border-line bg-background px-4 py-1.5 text-sm font-medium text-muted"
              >
                <span className="mr-2 h-2 w-2 rounded-full bg-violet" aria-hidden="true"></span>
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
