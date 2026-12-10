import Link from "next/link";
import { IconArrowLeft, IconSearch } from "@tabler/icons-react";
import { navGroups } from "@/content/site";
import { WebgiverseLogo } from "@/components/WebgiverseLogo";

export default function NotFound() {
  const quickLinks = navGroups
    .filter((group) => group.href)
    .map((group) => ({ label: group.label, href: group.href ?? "/" }));

  return (
    <section className="py-24 lg:py-32">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-10 lg:px-16">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-electric-soft text-electric">
          <IconSearch className="h-8 w-8" />
        </span>
        <p className="mt-6 font-display text-6xl font-bold text-electric">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-foreground sm:text-3xl">
          Cette page a quitté l&apos;orbite.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          La page que vous cherchez n&apos;existe pas ou a été déplacée. Revenez à l&apos;accueil ou explorez nos
          principales sections ci-dessous.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-electric hover:text-electric"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
        >
          <IconArrowLeft className="h-4 w-4" />
          Retour à l&apos;accueil
        </Link>

        <div className="mt-12 flex justify-center">
          <Link href="/" aria-label="Webgiverse — Accueil">
            <WebgiverseLogo size={40} withText />
          </Link>
        </div>
      </div>
    </section>
  );
}
