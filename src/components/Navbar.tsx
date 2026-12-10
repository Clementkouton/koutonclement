"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconChevronDown,
  IconMenu2,
  IconX,
  IconUserCircle,
  IconLayoutDashboard,
  IconArrowRight,
} from "@tabler/icons-react";
import { services, formations, secteurs, secteurIcons, siteConfig } from "@/content/site";
import { ServiceIcon } from "@/components/icons";
import { WebgiverseLogo } from "@/components/WebgiverseLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

/* Barre de navigation avec méga-menus :
   - openMenu : "services" | "formations" | "secteurs" | null
   - survol = ouverture, uniquement sur vraies souris (hover:hover + pointer:fine) :
     sur écran tactile, le navigateur simule un mouseenter au premier tap,
     ce qui ferait basculer le clic — le tactile reste donc en pur clic
   - clic = bascule, protégé par une garde anti-rebond (le clic qui suit un
     survol ne referme pas le panneau qui vient de s'ouvrir)
   - le panneau est enveloppé dans un conteneur qui inclut l'espace bouton→panneau :
     aucune « zone morte », le menu ne se referme plus en allant vers le panneau
   - fermeture : clic extérieur, Échap, changement de route, sortie du survol (250 ms). */

type MenuKey = "services" | "formations" | "secteurs";

const menuKeys: { key: MenuKey; label: string; href: string; viewAll: string }[] = [
  { key: "services", label: "Services", href: "/services", viewAll: "Voir les 12 services et les offres" },
  { key: "formations", label: "Formations", href: "/formations", viewAll: "Voir les 4 formations et les sessions" },
  { key: "secteurs", label: "Secteurs", href: "/secteurs", viewAll: "Voir les 9 secteurs couverts" },
];

const serviceColumnOne = services.slice(0, 6);
const serviceColumnTwo = services.slice(6, 12);

export function Navbar() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<MenuKey | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /* Garde anti-rebond : le survol ouvre le panneau ; sans cette garde, le clic
     qui suit (souris réelle comme simulation Playwright) refermerait aussitôt. */
  const hoverOpenedAt = useRef(0);
  /* Le survol n'ouvre le menu que sur les appareils à vraie souris. */
  const [hoverCapable, setHoverCapable] = useState(false);
  /* Après une fermeture programmatique (Échap, changement de route), le navigateur
     peut garder un :hover « collant » sous le pointeur qui ré-afficherait le panneau
     en CSS pur. On le supprime un instant, puis on rend la main au survol normal. */
  const [suppressHover, setSuppressHover] = useState(false);

  useEffect(() => {
    setHoverCapable(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  function cancelClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function scheduleClose() {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenMenu(null), 250);
  }

  /* Fermeture programmatique unifiée : état JS + suppression du :hover collant
     (le panneau CSS-pur resterait sinon affiché sous le pointeur). */
  function closeMenu() {
    setOpenMenu(null);
    setSuppressHover(true);
    if (suppressTimer.current) clearTimeout(suppressTimer.current);
    suppressTimer.current = setTimeout(() => setSuppressHover(false), 700);
  }

  useEffect(() => {
    closeMenu();
    setMobileOpen(false);
    setMobileExpanded(null);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const simpleLinks: { label: string; href: string }[] = [
    { label: "Projets", href: "/projets" },
    { label: "Ressources", href: "/ressources" },
    { label: "À propos", href: "/a-propos" },
  ];

  function isMenuActive(key: MenuKey): boolean {
    return pathname.startsWith(`/${key}`);
  }

  function ServiceLink({ href, label, description }: { href: string; label: string; description: string }) {
    return (
      <Link
        href={href}
        className="block whitespace-nowrap rounded-lg px-3 py-2 transition-colors hover:bg-surface"
        onClick={closeMenu}
      >
        <span className="block text-sm font-semibold text-foreground">{label}</span>
        <span className="mt-0.5 block whitespace-normal text-xs leading-snug text-muted">{description}</span>
      </Link>
    );
  }

  return (
    <header ref={navRef} className="sticky top-0 z-50 border-b border-line bg-background">
      <nav className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-6 sm:px-10 lg:px-16" aria-label="Navigation principale">
        <Link href="/" className="shrink-0 whitespace-nowrap" aria-label={`${siteConfig.name} — Accueil`}>
          <WebgiverseLogo size={36} withText />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {menuKeys.map((group) => (
            <div
              key={group.key}
              className="group relative"
              onMouseEnter={() => {
                if (!hoverCapable) return;
                cancelClose();
                setOpenMenu(group.key);
                hoverOpenedAt.current = Date.now();
              }}
              onMouseLeave={() => {
                if (!hoverCapable) return;
                scheduleClose();
              }}
            >
              <button
                type="button"
                onClick={() => {
                  if (hoverCapable && Date.now() - hoverOpenedAt.current < 350) {
                    return; // vient de s'ouvrir au survol : le clic ne referme pas
                  }
                  setOpenMenu(openMenu === group.key ? null : group.key);
                }}
                aria-expanded={openMenu === group.key}
                aria-haspopup="true"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  openMenu === group.key || isMenuActive(group.key)
                    ? "bg-blue-50 text-[#1D4ED8] font-semibold dark:bg-blue-950 dark:text-blue-300"
                    : "text-muted hover:bg-surface hover:text-foreground"
                }`}
              >
                {group.label}
                <IconChevronDown
                  className={`h-4 w-4 transition-transform ${openMenu === group.key ? "rotate-180" : ""}`}
                />
              </button>

              {/*
                Panneau TOUJOURS rendu dans le DOM, masqué par défaut :
                - `group-hover:block` → l'affiche en CSS pur au survol, SANS JavaScript
                  (fonctionne même avant l'hydratation React)
                - `block!` → affiché par l'état JS (clic, clavier) tant qu'openMenu correspond
                Le conteneur inclut l'espace bouton→panneau (pt-2.5) : aucune zone morte.
                Services aligné à gauche du bouton pour rester dans le viewport dès 1024 px.
              */}
              <div
                className={`absolute top-full z-50 hidden pt-2.5 group-hover:block ${
                  openMenu === group.key ? "block!" : ""
                } ${suppressHover ? "hidden!" : ""} ${
                  group.key === "services" ? "left-0" : "left-1/2 -translate-x-1/2"
                }`}
              >
                <div
                  className={`rounded-2xl border border-line bg-background p-6 shadow-xl ${
                    group.key === "services" ? "w-[700px]" : "w-[640px]"
                  }`}
                >
                  {group.key === "services" ? (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                      {[serviceColumnOne, serviceColumnTwo].map((column) => (
                        <div key={column[0].slug} className="space-y-1">
                          {column.map((service) => (
                            <ServiceLink
                              key={service.slug}
                              href={`/services/${service.slug}`}
                              label={service.name}
                              description={service.tagline}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {group.key === "formations" ? (
                    <div className="space-y-1">
                      {formations.map((formation) => (
                        <Link
                          key={formation.slug}
                          href={`/formations/${formation.slug}`}
                          onClick={closeMenu}
                          className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface"
                        >
                          <span className="min-w-0">
                            <span className="block whitespace-nowrap text-sm font-semibold text-foreground">
                              {formation.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-muted">{formation.audience}</span>
                          </span>
                          <span className="shrink-0 whitespace-nowrap rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-[#1D4ED8] dark:bg-blue-950 dark:text-blue-300">
                            {formation.duration} · {formation.level}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {group.key === "secteurs" ? (
                    <div className="grid grid-cols-3 gap-x-4 gap-y-1">
                      {secteurs.map((secteur) => (
                        <Link
                          key={secteur.slug}
                          href={`/secteurs/${secteur.slug}`}
                          onClick={closeMenu}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 transition-colors hover:bg-surface"
                        >
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8] dark:bg-blue-950 dark:text-blue-300">
                            <ServiceIcon icon={secteurIcons[secteur.slug] ?? "briefcase"} className="h-4 w-4" />
                          </span>
                          <span className="whitespace-nowrap text-sm font-semibold text-foreground">{secteur.name}</span>
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                    <Link
                      href={group.href}
                      onClick={closeMenu}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-electric transition-colors hover:text-electric-hover"
                    >
                      {group.viewAll}
                      <IconArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/contact"
                      onClick={closeMenu}
                      className="whitespace-nowrap rounded-full bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-blue-50 hover:text-[#1D4ED8] dark:hover:bg-blue-950 dark:hover:text-blue-300"
                    >
                      Demander un audit gratuit
                    </Link>
                  </div>
                </div>
                </div>
            </div>
          ))}

          {simpleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-electric-soft text-electric"
                  : "text-muted hover:bg-surface hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/espace-client/connexion"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-electric hover:text-electric md:inline-flex"
          >
            <IconUserCircle className="h-4 w-4" />
            Espace Client
          </Link>
          <Link
            href="/contact"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] sm:inline-flex"
          >
            {siteConfig.cta.primary}
            <IconArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-foreground lg:hidden"
          >
            {mobileOpen ? <IconX className="h-5 w-5" /> : <IconMenu2 className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="border-t border-line bg-background lg:hidden">
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto px-4 py-4 sm:px-6">
            {menuKeys.map((group) => (
              <div key={group.key} className="border-b border-line py-2">
                <button
                  type="button"
                  onClick={() => setMobileExpanded(mobileExpanded === group.key ? null : group.key)}
                  className="flex w-full items-center justify-between px-2 py-2.5 text-left text-sm font-semibold text-foreground"
                  aria-expanded={mobileExpanded === group.key}
                >
                  {group.label}
                  <IconChevronDown
                    className={`h-4 w-4 text-muted transition-transform ${
                      mobileExpanded === group.key ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileExpanded === group.key ? (
                  <ul className="space-y-0.5 pb-2 pl-2">
                    {group.key === "services"
                      ? services.map((service) => (
                          <li key={service.slug}>
                            <Link href={`/services/${service.slug}`} className="block whitespace-nowrap rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface hover:text-foreground">
                              {service.name}
                            </Link>
                          </li>
                        ))
                      : null}
                    {group.key === "formations"
                      ? formations.map((formation) => (
                          <li key={formation.slug}>
                            <Link href={`/formations/${formation.slug}`} className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface hover:text-foreground">
                              {formation.title}
                            </Link>
                          </li>
                        ))
                      : null}
                    {group.key === "secteurs"
                      ? secteurs.map((secteur) => (
                          <li key={secteur.slug}>
                            <Link href={`/secteurs/${secteur.slug}`} className="block whitespace-nowrap rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface hover:text-foreground">
                              {secteur.name}
                            </Link>
                          </li>
                        ))
                      : null}
                    <li>
                      <Link
                        href={group.href}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-electric"
                      >
                        {group.viewAll}
                        <IconArrowRight className="h-4 w-4" />
                      </Link>
                    </li>
                  </ul>
                ) : null}
              </div>
            ))}

            {simpleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block whitespace-nowrap border-b border-line px-2 py-3 text-sm font-semibold text-foreground"
              >
                {link.label}
              </Link>
            ))}

            <div className="space-y-2.5 py-4">
              <Link
                href="/espace-client/connexion"
                className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-medium text-foreground"
              >
                <IconLayoutDashboard className="h-4 w-4" />
                Espace Client
              </Link>
              <Link
                href="/contact"
                className="flex items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {siteConfig.cta.primary}
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
