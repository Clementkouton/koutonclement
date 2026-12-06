"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconMenu2,
  IconX,
  IconLayoutDashboard,
  IconCalendarPlus,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

interface NavbarProps {
  user: { name: string; role: "CLIENT" | "ADMIN" } | null;
}

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/projects", label: "Projets" },
  { href: "/services", label: "Services & Tarifs" },
  { href: "/about", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ user }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <nav className="glass-nav border-b border-line/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-flame to-honey font-display text-sm font-bold text-night shadow-lg shadow-flame/20 transition-transform group-hover:scale-105">
                CK
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-paper">
                Webgiverse
              </span>
            </Link>

            {/* Liens desktop */}
            <div className="hidden md:flex items-center gap-1">
              {LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-flame/10 text-flame"
                        : "text-mist hover:text-paper hover:bg-white/5"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Actions desktop */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              <Link
                href={user ? "/dashboard" : "/login"}
                className="flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-2 text-sm font-medium text-paper transition-colors hover:border-flame/50 hover:text-flame"
              >
                <IconLayoutDashboard size={16} stroke={1.8} />
                {user ? "Espace Client" : "Espace Client"}
              </Link>
              <Link
                href="/contact?intent=call"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-4 py-2 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03]"
              >
                <IconCalendarPlus size={16} stroke={2} />
                Réserver un appel
              </Link>
            </div>

            {/* Bouton mobile */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden rounded-lg p-2 text-mist hover:bg-white/5 hover:text-paper"
              aria-label="Menu"
            >
              {open ? <IconX size={22} /> : <IconMenu2 size={22} />}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="md:hidden overflow-hidden border-t border-line/60"
            >
              <div className="space-y-1 px-4 py-4">
                {LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block rounded-lg px-3 py-2.5 text-sm font-medium",
                      pathname === link.href
                        ? "bg-flame/10 text-flame"
                        : "text-mist hover:bg-white/5 hover:text-paper"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="flex items-center gap-2 pt-3">
                  <ThemeToggle className="h-11 w-11 rounded-xl" iconSize={18} />
                  <Link
                    href={user ? "/dashboard" : "/login"}
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-xl border border-line bg-panel px-3 py-2.5 text-center text-sm font-medium text-paper"
                  >
                    Espace Client
                  </Link>
                  <Link
                    href="/contact?intent=call"
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-xl bg-gradient-to-r from-flame to-honey px-3 py-2.5 text-center text-sm font-semibold text-night"
                  >
                    Réserver un appel
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
