"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandMark, BrandWord } from "@/components/brand-logo";

interface NavbarProps {
  user: {
    name: string;
    role: "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "SUPPORT" | "DEVELOPER" | "CLIENT";
  } | null;
}

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/projects", label: "Projets" },
  { href: "/services", label: "Services" },
  { href: "/devis", label: "Devis" },
  { href: "/about", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

/**
 * Navbar CLÉMENT LABS — SaaS premium, une seule ligne sur desktop.
 * Conteneur fluide max-w-[1640px] · liens `whitespace-nowrap shrink-0` (aucun
 * retour à la ligne, même à 1280px) · tiroir mobile sous 1024px.
 */
export function Navbar({ user }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <nav className="glass-nav border-b border-line/60">
        <div className="w-full max-w-[1640px] mx-auto px-5 py-3 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between gap-6">
            {/* Logo — icône géométrique orange + Clément Labs */}
            <Link href="/" className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap">
              <BrandMark />
              <BrandWord className="text-lg" />
            </Link>

            {/* Liens centraux — une seule ligne, fluides et aérés
                (gap resserré sous xl : 6 liens doivent tenir à 1024px) */}
            <div className="hidden items-center gap-5 text-sm font-medium lg:flex xl:gap-7">
              {LINKS.map((link) => {
                // Route imbriquée incluse : /projects/stagetrack active « Projets ».
                const active =
                  link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-lg px-1.5 py-1.5 transition-colors",
                      active
                        ? "nav-active text-flame"
                        : "text-mist hover:text-flame"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Actions à droite — thème, espace client, RDV */}
            <div className="flex shrink-0 items-center gap-3">
              <ThemeToggle className="h-9 w-9 rounded-full" />
              <Link
                href={user ? "/dashboard" : "/login"}
                className="hidden items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-panel px-3.5 py-2 text-sm font-medium text-paper transition-colors hover:border-flame/50 hover:text-flame sm:inline-flex"
              >
                Espace Client
              </Link>
              <Link
                href="/contact?intent=call"
                className="hidden items-center gap-2 whitespace-nowrap rounded-xl bg-flame px-4 py-2 text-sm font-semibold text-[var(--on-accent)] shadow-sm shadow-orange-500/20 transition-colors hover:bg-honey sm:inline-flex"
              >
                Réserver un appel
              </Link>
              {/* Hamburger — tiroir mobile sous 1024px */}
              <button
                onClick={() => setOpen(!open)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-panel text-mist transition-colors hover:border-flame/50 hover:text-flame lg:hidden"
                aria-label="Menu"
                aria-expanded={open}
              >
                {open ? <IconX size={20} /> : <IconMenu2 size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Tiroir mobile — logo, thème et hamburger déjà visibles dans la barre */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-line/60 bg-panel shadow-xl lg:hidden"
            >
              <div className="space-y-1 px-6 py-4">
                {LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium",
                      (link.href === "/" ? pathname === "/" : pathname.startsWith(link.href))
                        ? "nav-active text-flame"
                        : "text-mist hover:bg-flame/5 hover:text-paper"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                {/* Actions visibles uniquement sur très petits écrans
                    (< 640px) : au-delà, elles sont déjà dans la barre. */}
                <div className="flex items-center gap-2 pt-3 sm:hidden">
                  <Link
                    href={user ? "/dashboard" : "/login"}
                    onClick={() => setOpen(false)}
                    className="flex-1 whitespace-nowrap rounded-xl border border-line bg-panel px-3 py-2.5 text-center text-sm font-medium text-paper"
                  >
                    Espace Client
                  </Link>
                  <Link
                    href="/contact?intent=call"
                    onClick={() => setOpen(false)}
                    className="flex-1 whitespace-nowrap rounded-xl bg-flame px-3 py-2.5 text-center text-sm font-semibold text-[var(--on-accent)] shadow-sm shadow-orange-500/20"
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
