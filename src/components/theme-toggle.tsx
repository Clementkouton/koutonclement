"use client";

// ============================================================
// WEBGIVEVERSE — Bascule de thème globale Soleil / Lune
// ------------------------------------------------------------
// - dark (défaut)   : fond #0A0A0A · accent #F97316 — icône IconSun
// - light (AAA)     : fond #FFFFFF · accent #EA580C — icône IconMoon
// - Persistance : localStorage (`theme`), migration de `wg-theme`
// - La classe est appliquée sur <html> par le script anti-FOUC du
//   layout ; ici on lit l'état réel du DOM après montage (aucun
//   risque de décalage d'hydratation) et on anime la rotation.
// ============================================================

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { IconMoon, IconSun } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export type SiteTheme = "dark" | "light";

const THEME_KEY = "theme";
const LEGACY_THEME_KEY = "wg-theme";

/** Lit le thème actif : classe réelle de <html>, sinon localStorage. */
export function getStoredTheme(): SiteTheme {
  if (typeof window === "undefined") return "dark";
  const fromDom = document.documentElement.classList.contains("light")
    ? "light"
    : document.documentElement.classList.contains("dark")
      ? "dark"
      : null;
  if (fromDom) return fromDom;
  const saved =
    window.localStorage.getItem(THEME_KEY) ?? window.localStorage.getItem(LEGACY_THEME_KEY);
  return saved === "light" ? "light" : "dark";
}

/** Applique le thème sur <html> et le persiste dans localStorage. */
export function applyTheme(theme: SiteTheme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // localStorage indisponible (navigation privée) — thème éphémère.
  }
}

interface ThemeToggleProps {
  className?: string;
  /** Taille de l'icône (17 par défaut). */
  iconSize?: number;
}

export function ThemeToggle({ className, iconSize = 17 }: ThemeToggleProps) {
  const [theme, setTheme] = useState<SiteTheme>("dark");

  useEffect(() => {
    setTheme(getStoredTheme());
  }, []);

  const isDark = theme === "dark";

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: SiteTheme = prev === "dark" ? "light" : "dark";
      applyTheme(next);
      return next;
    });
  }, []);

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Activer le thème clair (contraste élevé)" : "Activer le thème sombre"}
      title={isDark ? "Passer en thème clair" : "Passer en thème sombre"}
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-panel text-mist transition-colors hover:border-flame/50 hover:text-flame",
        className,
      )}
    >
      <motion.span
        key={theme}
        initial={{ rotate: isDark ? 90 : -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="flex"
      >
        {isDark ? (
          <IconSun size={iconSize} stroke={1.8} />
        ) : (
          <IconMoon size={iconSize} stroke={1.8} />
        )}
      </motion.span>
    </button>
  );
}
