import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { siteConfig } from "@/content/site";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumb?: { label: string; href: string }[];
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumb,
  primaryCta = { label: siteConfig.cta.primary, href: "/contact" },
  secondaryCta,
}: PageHeroProps) {
  return (
    <section className="border-b border-line bg-surface">
      <div className="w-full max-w-[1600px] mx-auto px-6 py-16 sm:px-10 lg:px-16 lg:py-20">
        {breadcrumb ? (
          <nav aria-label="Fil d'ariane" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <Link href="/" className="transition-colors hover:text-foreground">
              Accueil
            </Link>
            {breadcrumb.map((crumb) => (
              <span key={crumb.href} className="flex items-center gap-1.5">
                <span aria-hidden="true">/</span>
                <Link href={crumb.href} className="transition-colors hover:text-foreground">
                  {crumb.label}
                </Link>
              </span>
            ))}
          </nav>
        ) : null}

        <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href={primaryCta.href}
            className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
          >
            {primaryCta.label}
            <IconArrowRight className="h-4 w-4" />
          </Link>
          {secondaryCta ? (
            <Link
              href={secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-electric hover:text-electric"
            >
              {secondaryCta.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
