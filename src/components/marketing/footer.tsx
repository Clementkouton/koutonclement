import Link from "next/link";
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandWhatsapp,
  IconMail,
  IconMapPin,
} from "@tabler/icons-react";
import { OWNER } from "@/lib/content";

const FOOTER_LINKS = [
  {
    title: "Navigation",
    links: [
      { href: "/", label: "Accueil" },
      { href: "/projects", label: "Projets" },
      { href: "/services", label: "Services & Tarifs" },
      { href: "/about", label: "À propos" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/services#automation", label: "Automatisation IA" },
      { href: "/services#assistants", label: "Assistants Virtuels" },
      { href: "/services#saas", label: "Développement SaaS" },
      { href: "/services#design", label: "Design UI/UX" },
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

export function Footer() {
  return (
    <footer className="border-t border-line bg-coal">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          {/* Marque */}
          <div>
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-flame to-honey font-display text-sm font-bold text-night">
                CK
              </span>
              <span className="font-display text-xl font-bold text-paper">Webgiverse</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
              Plateformes SaaS sur mesure, workflows d&apos;automatisation IA et assistants virtuels.
              Conçus avec la rigueur d&apos;un ingénieur génie logiciel, mesurés en ROI client.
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
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-mist transition-colors hover:text-flame"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-mist">
            © {new Date().getFullYear()} Webgiverse — Clément Kouton. Tous droits réservés.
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
