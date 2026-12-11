---
name: unslop-design
description: Directives strictes d'artisanat UI/UX pour éliminer le "AI slop" (interfaces génériques générées par IA) et produire un rendu sur mesure de niveau studio/fintech.
---

# Règles Anti-AI-Slop (Unslop Design — Clément Labs)

Toute interface générée ou modifiée doit éviter les clichés visuels des générations IA par défaut et respecter ces standards d'artisanat logiciel :

1. **Interdiction des clichés "AI Slop" :**
   - **Zéro dégradé violet/bleu générique** (`from-purple-500 to-indigo-600`), zéro effet néon excessif ou lueur floue criarde (`blur-3xl` partout). Respecter strictement la palette sobre **Noir `#0A0A0A` / Gris `#141414` / Blanc `#F8FAFC` / Orange `#F97316`**.
   - **Zéro texte marketing creux ou robotique** : bannir les formules toutes faites (*"Révolutionnez votre futur"*, *"Propulsez votre synergie"*). Écrire des titres précis, concrets et orientés métier/ingénierie.
   - **Zéro grille monotone de 3 cartes identiques partout** : varier les rythmes visuels (grilles Bento asymétriques, alignements éditoriaux nets, hiérarchie typographique marquée).

2. **Typographie & Hiérarchie Visuelle :**
   - Créer un contraste fort entre les titres (graisse `font-semibold` ou `font-bold`, `tracking-tight`, interlignage serré `leading-tight`) et les corps de texte (`leading-relaxed`, hiérarchie claire entre texte primaire, secondaire et métadonnées).
   - Aligner les chiffres clés et tableaux financiers/KPIs avec `tabular-nums` pour une lecture nette de niveau fintech.

3. **Surfaces, Bordures & Profondeur :**
   - **Mode Sombre (`dark`) :** Superposer subtilement les plans (`#0A0A0A` fond → `#141414` carte → `#1C1C1C` élément surélevé) avec des bordures fines `1px solid #262626`.
   - **Mode Clair (`light`) :** Fond `#F8FAFC`, cartes `#FFFFFF` avec ombre portée ultra-fine (`shadow-[0_1px_3px_rgba(15,23,42,0.05)]`) et bordures `1px solid #E2E8F0`. **Jamais de bordures noires brutes (`border-black`, `border-2`).**

4. **Micro-interactions & Détails d'Exécution :**
   - Transitions rapides, sèches et naturelles (`duration-150` ou `duration-200`, `ease-out`) — éviter les animations rebondissantes excessives ou lentes.
   - Espacements cohérents sur une échelle stricte (`4px / 8px / 12px / 16px / 24px / 32px / 48px`), alignement au pixel près dans les barres de navigation (`whitespace-nowrap shrink-0`), tableaux et modales (`autoComplete="off"`).
   - Soigner chaque état d'interface : état vide utile avec action claire, état de chargement discret (skeletons), et retours d'erreur explicites.
