"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandWhatsapp,
  IconMail,
  IconMapPin,
} from "@tabler/icons-react";
import { OWNER, PROJECTS } from "@/lib/content";
import { BrandMark, BrandWord } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

const FOOTER_LINKS = [
  {
    title: "Navigation",
    links: [
      { href: "/", label: "Accueil" },
      { href: "/projects", label: "Projets" },
      { href: "/services", label: "Services & Tarifs" },
      { href: "/devis", label: "Estimer un projet" },
      { href: "/about", label: "À propos" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/services/developpement-web-saas", label: "Développement Web & SaaS" },
      { href: "/services/automatisation-ia", label: "Automatisation IA" },
      { href: "/services/assistants-virtuels-ia", label: "Assistants Virtuels" },
      { href: "/services/securite-web", label: "Audit & Sécurité Web" },
    ],
  },
  {
    title: "Espace Client",
    links: [
      { href: "/login", label: "Connexion" },
      { href: "/register", label: "Créer un compte" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/contact", label: "Support" },
    ],
  },
];

/**
 * Le lien correspondant à la page courante est mis en évidence dans le
 * pied de page (y compris pour les routes imbriquées : /projects/[slug],
 * /services#ancre, /contact?project=…).
 */
function isActiveLink(pathname: string, href: string) {
  const base = href.split("#")[0].split("?")[0];
  if (base === "/") return pathname === "/";
  return pathname.startsWith(base);
}

export function Footer() {
  const pathname = usePathname();

  return (
    <footer className="border-t border-line bg-coal">
      <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Marque */}
          <div>
            <Link href="/" className="flex items-center gap-3">
              <BrandMark className="h-10 w-10" />
              <BrandWord className="text-xl" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
              Plateformes SaaS sur mesure, workflows d&apos;automatisation IA et assistants virtuels.
              Conçus avec la rigueur d&apos;un ingénieur génie logiciel, mesurés en ROI client.
            </p>
            {/* Badge de statut opérationnel — chiffres réels du catalogue projets */}
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3.5 py-1.5 text-xs font-medium text-green-700 dark:text-green-300">
              <span className="h-2 w-2 rounded-full bg-green-500 pulse-dot dark:bg-green-400" />
              {PROJECTS.filter((p) => p.status.toLowerCase().includes("production")).length}/
              {PROJECTS.length} plateformes opérationnelles
            </p>
            <div className="mt-5 flex gap-2.5">
              <a
                href={OWNER.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-mist transition-colors hover:border-flame/50 hover:text-flame"
                aria-label="GitHub"
              >
                <IconBrandGithub size={18} stroke={1.7} />
              </a>
              <a
                href={OWNER.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-mist transition-colors hover:border-flame/50 hover:text-flame"
                aria-label="LinkedIn"
              >
                <IconBrandLinkedin size={18} stroke={1.7} />
              </a>
              <a
                href={OWNER.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-mist transition-colors hover:border-green-400/50 hover:text-green-400"
                aria-label="WhatsApp"
              >
                <IconBrandWhatsapp size={18} stroke={1.7} />
              </a>
              <a
                href={`mailto:${OWNER.email}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-mist transition-colors hover:border-flame/50 hover:text-flame"
                aria-label="E-mail"
              >
                <IconMail size={18} stroke={1.7} />
              </a>
            </div>
          </div>

          {FOOTER_LINKS.map((section) => (
            <div key={section.title}>
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-paper">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => {
                  const active = isActiveLink(pathname, link.href);
                  return (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "inline-flex items-center gap-1.5 text-sm transition-colors",
                          active
                            ? "font-medium text-flame"
                            : "text-mist hover:text-flame"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full transition-colors",
                            active ? "bg-flame" : "bg-transparent"
                          )}
                        />
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-mist">
            © {new Date().getFullYear()} Clément Labs — Fondé par Clément Kouton. Tous droits réservés.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-mist">
            <IconMapPin size={14} stroke={1.7} />
            {OWNER.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
