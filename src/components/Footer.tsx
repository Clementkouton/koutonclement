import Link from "next/link";
import { IconMail, IconPhone, IconMapPin, IconExternalLink } from "@tabler/icons-react";
import { navGroups, secteurs, siteConfig } from "@/content/site";
import { WebgiverseLogo } from "@/components/WebgiverseLogo";

export function Footer() {
  const topServices = [
    "developpement-web-saas",
    "assistants-virtuels-rag",
    "automatisation-ia",
    "audit-securite-web",
    "agence-n8n",
    "agence-agent-ia",
  ];

  const serviceLinks = topServices
    .map((slug) => {
      const group = navGroups.find((g) => g.columns);
      const item = group?.columns?.flatMap((c) => c.items).find((i) => i.href === `/services/${slug}`);
      return item ?? null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <footer className="bg-navy-deep text-navy-foreground">
      <div className="w-full max-w-[1600px] mx-auto px-6 py-16 sm:px-10 lg:px-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" aria-label={`${siteConfig.name} — Accueil`} className="inline-block">
              <span className="inline-flex items-center gap-2.5">
                <WebgiverseLogo size={36} withText />
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-muted">
              {siteConfig.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Next.js", "PostgreSQL", "OpenAI", "Claude", "n8n"].map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[#1E293B] bg-surface px-3 py-1 text-xs font-medium text-navy-muted"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Services</h3>
            <ul className="mt-4 space-y-2.5">
              {serviceLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-navy-muted transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/services/produit-ia-ops" className="text-sm text-navy-muted transition-colors hover:text-white">
                  Produit IA &amp; Ops
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Entreprise</h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/projets" className="text-sm text-navy-muted transition-colors hover:text-white">
                  Nos projets
                </Link>
              </li>
              <li>
                <Link href="/formations/formation-ia" className="text-sm text-navy-muted transition-colors hover:text-white">
                  Formations
                </Link>
              </li>
              <li>
                <Link href={`/secteurs/${secteurs[0].slug}`} className="text-sm text-navy-muted transition-colors hover:text-white">
                  Secteurs
                </Link>
              </li>
              <li>
                <Link href="/ressources" className="text-sm text-navy-muted transition-colors hover:text-white">
                  Ressources
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="text-sm text-navy-muted transition-colors hover:text-white">
                  À propos
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-navy-muted transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/espace-client/connexion" className="text-sm text-navy-muted transition-colors hover:text-white">
                  Espace Client
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Contact</h3>
            <ul className="mt-4 space-y-3.5">
              <li className="flex items-start gap-2.5">
                <IconMail className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                <a href={`mailto:${siteConfig.email}`} className="text-sm text-navy-muted transition-colors hover:text-white">
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <IconPhone className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="text-sm text-navy-muted transition-colors hover:text-white">
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <IconMapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                <span className="text-sm text-navy-muted">
                  {siteConfig.cities.join(" · ")}<br />
                  {siteConfig.coverage}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <IconExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                <a
                  href={siteConfig.founder.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-navy-muted transition-colors hover:text-white"
                >
                  Portfolio du fondateur — Clément Labs
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#1E293B] pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-navy-muted">
            © 2026 {siteConfig.name} — Fondé par {siteConfig.founder.name}, {siteConfig.founder.role}. Tous droits réservés.
          </p>
          <p className="text-xs text-navy-muted">
            {siteConfig.founder.degree}
          </p>
        </div>
      </div>
    </footer>
  );
}
