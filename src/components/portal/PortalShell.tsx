"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  IconLayoutDashboard,
  IconFolder,
  IconActivity,
  IconReceipt2,
  IconMail,
  IconSettings,
  IconBell,
  IconSearch,
  IconLogout,
  IconMenu2,
  IconX,
  IconLifebuoy,
  IconChevronRight,
  IconCommand,
  IconCalendarEvent,
} from "@tabler/icons-react";
import { logout } from "@/actions/auth";
import { portalDemo, runStatusMeta } from "@/content/portal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WebgiverseLogo } from "@/components/WebgiverseLogo";

/* Shell du Portail Client, inspiré du template « Finexy finance dashboard » :
   sidebar fixe, topbar avec recherche, palette de commandes (⌘K), cloche de
   notifications et menu mobile. Toutes les données affichées viennent de
   src/content/portal.ts (démo) ou du serveur via les props. */

const navItems = [
  { href: "/espace-client/dashboard", label: "Vue d'ensemble", icon: IconLayoutDashboard },
  { href: "/espace-client/dashboard/projets", label: "Projets & livrables", icon: IconFolder },
  { href: "/espace-client/dashboard/activite", label: "Activité agents", icon: IconActivity },
  { href: "/espace-client/dashboard/factures", label: "Factures & devis", icon: IconReceipt2 },
  { href: "/espace-client/dashboard/calendrier", label: "Calendrier & sprints", icon: IconCalendarEvent },
  { href: "/espace-client/dashboard/messages", label: "Messagerie", icon: IconMail },
  { href: "/espace-client/dashboard/parametres", label: "Paramètres", icon: IconSettings },
];

type PortalUser = {
  name: string;
  email: string;
  role: string;
  company: string | null;
  initials: string;
  plan: string;
};

export function PortalShell({ user, children }: { user: PortalUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setPaletteOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        setPaletteQuery("");
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setNotifOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const paletteResults = useMemo(() => {
    const query = paletteQuery.trim().toLowerCase();
    const items = [
      ...navItems.map((item) => ({ label: item.label, href: item.href, kind: "Page" as const })),
      { label: "Demander un audit gratuit", href: "/contact", kind: "Action" as const },
      { label: "Centre d'aide", href: "/contact", kind: "Action" as const },
      { label: "Retour au site public", href: "/", kind: "Lien" as const },
    ];
    if (!query) return items;
    return items.filter((item) => item.label.toLowerCase().includes(query));
  }, [paletteQuery]);

  const unreadMessages = portalDemo.messages.filter((message) => message.unread).length;

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-10 lg:px-16">
      <div className="rounded-3xl border border-line bg-surface shadow-sm">
        {/* Bandeau supérieur du shell */}
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu du portail"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-foreground lg:hidden"
            >
              <IconMenu2 className="h-5 w-5" />
            </button>
            <Link href="/" className="hidden lg:inline-flex" aria-label="Webgiverse — site public">
              <WebgiverseLogo size={30} withText />
            </Link>
            <span className="hidden rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric lg:inline-flex">
              {user.plan}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setPaletteOpen(true);
                setPaletteQuery("");
              }}
              className="hidden items-center gap-2 rounded-full border border-line bg-background px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-electric hover:text-foreground md:inline-flex"
              aria-label="Rechercher (Ctrl + K)"
            >
              <IconSearch className="h-4 w-4" />
              Rechercher
              <span className="inline-flex items-center gap-0.5 rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold">
                <IconCommand className="h-3 w-3" />K
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-expanded={notifOpen}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-background text-muted transition-colors hover:border-electric hover:text-foreground"
              >
                <IconBell className="h-4.5 w-4.5" />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
              </button>
              {notifOpen ? (
                <div className="absolute right-0 top-full z-30 mt-2 w-80 rounded-2xl border border-line bg-background p-4 shadow-xl">
                  <p className="text-sm font-bold text-foreground">Notifications</p>
                  <ul className="mt-3 space-y-3">
                    {portalDemo.notifications.map((notification) => (
                      <li key={notification.id} className="flex items-start gap-3">
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            notification.tone === "warning"
                              ? "bg-warning"
                              : notification.tone === "success"
                                ? "bg-success"
                                : "bg-[#1D4ED8]"
                          }`}
                        />
                        <div>
                          <p className="text-xs font-semibold text-foreground">{notification.title}</p>
                          <p className="mt-0.5 text-xs leading-snug text-muted">{notification.detail}</p>
                          <p className="mt-0.5 text-[10px] text-muted">{notification.at}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <ThemeToggle />

            <div className="flex items-center gap-2.5 rounded-full border border-line bg-background py-1 pl-1 pr-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1D4ED8] text-xs font-bold text-white">
                {user.initials}
              </span>
              <div className="hidden sm:block">
                <p className="text-xs font-bold leading-tight text-foreground">{user.name}</p>
                <p className="text-[10px] leading-tight text-muted">{user.company ?? user.email}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[250px_1fr]">
          {/* Sidebar desktop */}
          <aside className="hidden border-r border-line px-4 py-6 lg:block">
            <PortalNav pathname={pathname} unread={unreadMessages} />
          </aside>

          {/* Contenu */}
          <main className="min-w-0 px-4 py-6 sm:px-6">{children}</main>
        </div>
      </div>

      {/* Drawer mobile */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu du portail">
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-navy-deep/70"
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-line bg-background p-5">
            <div className="flex items-center justify-between">
              <WebgiverseLogo size={30} withText />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-foreground"
              >
                <IconX className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6">
              <PortalNav pathname={pathname} unread={unreadMessages} />
            </div>
          </div>
        </div>
      ) : null}

      {/* Palette de commandes ⌘K */}
      {paletteOpen ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Recherche rapide">
          <button
            type="button"
            aria-label="Fermer la recherche"
            onClick={() => setPaletteOpen(false)}
            className="absolute inset-0 bg-navy-deep/70"
          />
          <div className="absolute left-1/2 top-24 w-[min(560px,92vw)] -translate-x-1/2 rounded-2xl border border-line bg-background shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <IconSearch className="h-4.5 w-4.5 text-muted" />
              <input
                autoFocus
                value={paletteQuery}
                onChange={(event) => setPaletteQuery(event.target.value)}
                placeholder="Aller à : projets, factures, activité..."
                className="h-8 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                aria-label="Recherche rapide"
              />
              <span className="rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                Esc
              </span>
            </div>
            <ul className="max-h-72 overflow-y-auto p-2">
              {paletteResults.map((item) => (
                <li key={`${item.kind}-${item.href}-${item.label}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setPaletteOpen(false);
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface"
                  >
                    <span className="text-sm font-medium text-foreground">{item.label}</span>
                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
                      {item.kind}
                      <IconChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </li>
              ))}
              {paletteResults.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-muted">Aucun résultat pour « {paletteQuery} »</li>
              ) : null}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PortalNav({ pathname, unread }: { pathname: string; unread: number }) {
  return (
    <div className="flex h-full flex-col">
      <div className="rounded-2xl bg-navy-deep p-4 text-navy-foreground">
        <p className="text-[10px] font-bold uppercase tracking-wider text-navy-muted">Statut du compte</p>
        <p className="mt-1 text-sm font-bold text-white">{portalDemo.user.plan}</p>
        <p className="mt-1 text-xs text-navy-muted">Chef de projet : {portalDemo.user.accountManager}</p>
        <p className="mt-3 flex items-center justify-between text-xs">
          <span className="text-navy-muted">Crédit d&apos;accompagnement</span>
          <span className="font-bold text-white">
            {portalDemo.credits.value} / {portalDemo.credits.total}
          </span>
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface" aria-hidden="true">
          <div className="h-full w-[65%] rounded-full bg-[#1D4ED8]" />
        </div>
      </div>

      <nav className="mt-5 flex-1" aria-label="Navigation du portail">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active ? "bg-electric-soft text-electric" : "text-muted hover:bg-surface hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.label}
                  {item.label === "Messagerie" && unread > 0 ? (
                    <span className="ml-auto rounded-full bg-[#1D4ED8] px-2 py-0.5 text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-5 space-y-1 border-t border-line pt-4">
        <Link
          href="/contact"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
        >
          <IconLifebuoy className="h-4.5 w-4.5" />
          Centre d&apos;aide
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted transition-colors hover:bg-warning-soft hover:text-warning"
          >
            <IconLogout className="h-4.5 w-4.5" />
            Se déconnecter
          </button>
        </form>
        <p className="mt-3 px-3 text-[10px] leading-relaxed text-muted">
          Dernière exécution d&apos;agent : aujourd&apos;hui 09:12 ({runStatusMeta.success.label.toLowerCase()})
        </p>
      </div>
    </div>
  );
}
