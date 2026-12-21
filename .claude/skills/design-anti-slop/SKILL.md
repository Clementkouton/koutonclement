---
name: design-anti-slop
description: Standards d'artisanat UI/UX reproduisant nativement les meilleurs composants 21st.dev (Aceternity, Magic UI, Geist, Origin UI) avec Tailwind CSS v4 et Framer Motion, sans clé API ni AI slop.
---

# Design System & Composants 21st.dev Natifs (Clément Labs)

1. **Architecture Composants Niveau 21st.dev (100 % Natif, Zéro Clé API) :**
   - Reproduire avec précision l'architecture et la finition des meilleurs composants de `https://21st.dev/community/components` (`Liquid Metal / Animated Hero`, `Text Rotate`, `Liquid Glass / Shimmer Button`, `Spotlight Card`, `Features Bento`, `Container Scroll Animation`, `Logo Cloud Marquee`, `Interactive Hover Preview`, `Animated AI Chat`, `Split Sign-In`, `Motion Sidebar`, `Motion Footer`) uniquement avec **React, Tailwind CSS v4, Framer Motion et `@tabler/icons-react`**.
   - **Adaptation stricte à la charte Clément Labs :** Tout composant inspiré de 21st.dev doit être immédiatement adapté aux tokens de couleur du projet (jamais de dégradés violets/bleus par défaut).

2. **Charte Chromatique & Profondeur :**
   - **Mode Sombre (`dark`) :** Fond global `#0A0A0A`, cartes `#141414`, éléments surélevés `#1C1C1C`, bordures fines `1px solid #262626`, texte principal `#FFFFFF`, texte secondaire `#A3A3A3`.
   - **Mode Clair (`light`) :** Fond global `#F8FAFC` (Slate 50), cartes `#FFFFFF` avec ombre légère (`shadow-[0_1px_3px_rgba(15,23,42,0.05)]`) et bordures subtiles `1px solid #E2E8F0`. **Interdiction stricte des bordures noires épaisses (`border-black`, `border-2`).**
   - **Accent unique :** Orange `#F97316` (hover `#EA580C`) et Ambre `#F59E0B`.

3. **Éradication du "AI Slop" & Ergonomie :**
   - **Zéro rédaction robotique :** Bannir les formules creuses (*"Propulsez votre synergie"*, *"Révolutionnez votre futur"*). Rédiger des textes précis, orientés ingénierie, chiffres réels et résultats business.
   - **Zéro modale transparente :** Toutes les boîtes de dialogue (`PaymentDialog`, `RelanceDialog`, modales Admin) ont un fond 100 % opaque (`bg-[#141414]` en dark, `bg-white` en light) avec overlay flouté (`bg-black/80 backdrop-blur-md`).
   - **Pleine largeur adaptative :** Utiliser `w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16` (jamais bridé à `max-w-7xl`).
   - **Finitions studio :** Chiffres alignés en `tabular-nums`, navbar stricte sur 1 ligne (`whitespace-nowrap shrink-0`), icônes `@tabler/icons-react`, `autoComplete="off"` sur tous les champs d'administration.
