"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { useTheme } from "@/components/ThemeProvider";

/* Bouton Lune / Soleil branché au ThemeProvider :
   - en thème clair : lune affichée, clic = thème sombre
   - en thème sombre : soleil affiché, clic = thème clair
   Icône rendue après montage pour éviter tout écart d'hydratation. */

export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Passer en thème clair" : "Passer en thème sombre"}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-electric hover:text-electric"
    >
      {/* Soleil ambre (lisible sur fond sombre) quand le thème est dark, lune sinon. */}
      {mounted && isDark ? <IconSun className="h-4.5 w-4.5 text-amber-400" /> : <IconMoon className="h-4.5 w-4.5" />}
    </button>
  );
}
