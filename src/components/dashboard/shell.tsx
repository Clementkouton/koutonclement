"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconLayoutDashboard,
  IconActivity,
  IconWallet,
  IconReceipt2,
  IconMessageCircle2,
  IconSettings,
  IconGauge,
  IconUsers,
  IconCreditCard,
  IconPackages,
  IconMessages,
  IconUsersGroup,
  IconServerCog,
  IconWorld,
  IconLogout,
  IconSearch,
  IconMenu2,
  IconX,
  IconChevronRight,
  IconArrowRight,
} from "@tabler/icons-react";
import { cn, initials } from "@/lib/utils";
import { can, isAdminRole, ROLE_LABELS, type Capability, type Role } from "@/lib/rbac";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark } from "@/components/brand-logo";
import { DashboardAiCopilot } from "@/components/dashboard/dashboard-ai-copilot";

interface ShellUser {
  name: string;
  email: string;
  role: Role;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number | string; stroke?: number; className?: string }>;
  capability?: Capability;
}

/** Navigation du Portail Client (rôle CLIENT). */
const CLIENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Vue d'ensemble", icon: IconLayoutDashboard },
  { href: "/dashboard/activity", label: "Activité & Logs IA", icon: IconActivity },
  { href: "/dashboard/wallets", label: "Abonnements & Crédits", icon: IconWallet },
  { href: "/dashboard/invoices", label: "Factures & Devis", icon: IconReceipt2 },
  { href: "/dashboard/inbox", label: "Messagerie & Support", icon: IconMessageCircle2 },
  { href: "/dashboard/settings", label: "Paramètres", icon: IconSettings },
];

/**
 * Navigation du Centre de Commandement (équipe) — filtrée par la matrice
 * RBAC : chaque item n'apparaît que si le rôle porte la capacité.
 */
const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Vue d'ensemble", icon: IconGauge, capability: "overview" },
  { href: "/dashboard/admin/clients", label: "Clients & Projets", icon: IconUsers, capability: "clients" },
  { href: "/dashboard/admin/billing", label: "Devis & Facturation", icon: IconCreditCard, capability: "finance" },
  { href: "/dashboard/admin/deliveries", label: "Livraisons & Livrables", icon: IconPackages, capability: "deliveries" },
  { href: "/dashboard/admin/messages", label: "Messagerie & Contacts", icon: IconMessages, capability: "messages" },
  { href: "/dashboard/admin/team", label: "Équipe & Rôles", icon: IconUsersGroup, capability: "team" },
  { href: "/dashboard/admin/system", label: "Système & Maintenance", icon: IconServerCog, capability: "system" },
  { href: "/dashboard/settings", label: "Paramètres", icon: IconSettings },
];

/** Palette de commandes ⌘K — navigation rapide + actions. */
function CommandPalette({
  open,
  onClose,
  items,
}: {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = items.map((item) => ({
    label: item.label,
    hint: "Aller à la page",
    run: () => router.push(item.href),
  }));

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const runAt = (index: number) => {
    const cmd = filtered[index];
    if (!cmd) return;
    onClose();
    cmd.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAt(cursor);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 pt-[14vh] px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-[var(--db-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--db-border)] px-4 py-3.5">
              <IconSearch size={18} stroke={1.8} className="text-[var(--db-muted)]" />
              <input autoComplete="off"
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Rechercher une page, une action…"
                className="flex-1 bg-transparent text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:outline-none"
              />
              <kbd className="rounded-md border border-[var(--db-border)] px-2 py-0.5 text-[10px] text-[var(--db-muted)]">
                ESC
              </kbd>
            </div>
            <div className="max-h-72 overflow-y-auto p-2">
              {filtered.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-[var(--db-muted)]">
                  Aucun résultat pour « {query} »
                </p>
              )}
              {filtered.map((cmd, i) => (
                <button
                  key={cmd.label}
                  onClick={() => runAt(i)}
                  onMouseEnter={() => setCursor(i)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                    i === cursor
                      ? "bg-flame/15 text-flame"
                      : "text-[var(--db-text)] hover:bg-[var(--db-surface-2)]"
                  )}
                >
                  <IconChevronRight
                    size={14}
                    stroke={2}
                    className={i === cursor ? "text-flame" : "text-[var(--db-muted)]"}
                  />
                  <span className="flex-1">{cmd.label}</span>
                  <span className="text-[11px] text-[var(--db-muted)]">{cmd.hint}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DashboardShell({
  user,
  children,
}: {
  user: ShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Raccourci ⌘K / Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  // Navigation par rôle : Portail Client ou Centre de Commandement (RBAC).
  const isTeam = isAdminRole(user.role);
  const items = isTeam
    ? ADMIN_NAV.filter((item) => !item.capability || can(user.role, item.capability))
    : CLIENT_NAV;

  const pageTitle =
    [...items].reverse().find((item) => pathname === item.href || pathname.startsWith(item.href + "/"))
      ?.label ?? "Vue d'ensemble";

  const sidebarContent = (
    <>
      {/* Logo */}
      <Link href="/" className="group flex items-center gap-3 px-5 py-5">
        <BrandMark />
        <div>
          <p className="font-display text-sm font-bold text-[var(--db-text)]">Clément Labs</p>
          <p className="text-[10px] uppercase tracking-wider text-[var(--db-muted)]">
            {isTeam ? "Centre de Commandement" : "Portail Client"}
          </p>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "nav-active text-flame"
                  : "text-[var(--db-muted)] hover:bg-[var(--db-surface-2)] hover:text-[var(--db-text)]"
              )}
            >
              <item.icon size={18} stroke={1.8} />
              {item.label}
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="ml-auto h-1.5 w-1.5 rounded-full bg-flame"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Pied de sidebar */}
      <div className="space-y-1 border-t border-[var(--db-border)] px-3 py-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--db-muted)] transition-colors hover:bg-[var(--db-surface-2)] hover:text-[var(--db-text)]"
        >
          <IconWorld size={18} stroke={1.8} />
          Retour au site
        </Link>
        <button
          onClick={logout}
          className="flex w-full shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--db-muted)] transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <IconLogout size={18} stroke={1.8} />
          Déconnexion
        </button>
      </div>
    </>
  );

  return (
    <div className="dash ds-bg min-h-screen">
      {/* Palette ⌘K */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={items} />

      {/* Sidebar desktop */}
      <aside className="ds-shadow fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-[var(--db-border)] bg-[var(--db-surface)] lg:flex">
        {sidebarContent}
      </aside>

      {/* Drawer mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="ds-shadow fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[var(--db-border)] bg-[var(--db-surface)] lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Contenu principal */}
      <div className="lg:pl-72">
        {/* Topbar */}
        <header className="ds-shadow sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[var(--db-border)] bg-[var(--db-surface)]/80 px-4 backdrop-blur-xl sm:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)] lg:hidden"
            aria-label="Menu"
          >
            <IconMenu2 size={20} />
          </button>

          <h1 className="font-display text-base font-semibold text-[var(--db-text)]">
            {pageTitle}
          </h1>

          <div className="ml-auto flex items-center gap-2">
            {/* Recherche ⌘K */}
            <button
              onClick={() => setPaletteOpen(true)}
              className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--db-border)] bg-[var(--db-surface)] px-3 py-2 text-sm text-[var(--db-muted)] transition-colors hover:border-flame/40 hover:text-[var(--db-text)]"
            >
              <IconSearch size={15} stroke={1.8} />
              <span className="hidden sm:inline">Rechercher…</span>
              <kbd className="hidden rounded-md border border-[var(--db-border)] px-1.5 py-0.5 text-[10px] sm:inline">
                ⌘K
              </kbd>
            </button>

            {/* Thème clair/sombre — Soleil/Lune, global et persistant */}
            <ThemeToggle />

            {/* Menu utilisateur */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl border border-[var(--db-border)] bg-[var(--db-surface)] py-1.5 pl-1.5 pr-3 transition-colors hover:border-flame/40"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame font-display text-xs font-bold text-[var(--on-accent)]">
                  {initials(user.name)}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-semibold leading-tight text-[var(--db-text)]">
                    {user.name}
                  </span>
                  <span className="block text-[10px] leading-tight text-[var(--db-muted)]">
                    {ROLE_LABELS[user.role]}
                  </span>
                </span>
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-xl border border-[var(--db-border)] bg-[var(--db-surface)] shadow-xl"
                    >
                      <div className="border-b border-[var(--db-border)] px-4 py-3">
                        <p className="text-sm font-semibold text-[var(--db-text)]">{user.name}</p>
                        <p className="truncate text-xs text-[var(--db-muted)]">{user.email}</p>
                      </div>
                      <Link
                        href="/dashboard/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--db-text)] hover:bg-[var(--db-surface-2)]"
                      >
                        <IconSettings size={15} stroke={1.8} />
                        Paramètres du compte
                      </Link>
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                      >
                        <IconLogout size={15} stroke={1.8} />
                        Déconnexion
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Copilote IA Groq — présent sur toutes les pages du dashboard (⌘J) */}
      <DashboardAiCopilot role={user.role} />
    </div>
  );
}
