---
name: ui-ux-design-system
description: Charte graphique, ergonomie et règles UI/UX professionnelles (Dark Mode #0A0A0A et Light Mode #F8FAFC avec accent #F97316, zéro AI slop).
---

# Design System & Standards UI/UX

1. **Palette & Contraste Professionnel :**
   - **Mode Sombre (`dark`) :** Fond global `#0A0A0A`, cartes `#141414`, bordures `1px solid #262626`, texte principal `#FFFFFF`, texte secondaire `#A3A3A3`.
   - **Mode Clair (`light`) :** Fond global `#F8FAFC` (Slate 50), cartes `#FFFFFF` avec ombre légère (`shadow-sm`), bordures douces `1px solid #E2E8F0` (Slate 200). **Interdiction stricte des bordures noires épaisses (`border-black`, `border-2`) en mode clair.**
   - **Accent de marque :** Orange `#F97316` (hover `#EA580C`) et Ambre `#F59E0B`.
2. **Icônes :** Utiliser exclusivement `@tabler/icons-react` avec des tailles cohérentes (`w-4 h-4` ou `w-5 h-5`).
3. **Navigation, Modales & Formulaires :**
   - Tous les liens et boutons de la barre de navigation portent `whitespace-nowrap shrink-0` pour rester alignés sur une seule ligne sans retour à la ligne.
   - Ajouter systématiquement `autoComplete="off"` sur les champs de formulaires d'administration et modales pour éviter les superpositions d'autocomplétion du navigateur.
   - Soigner les états vides, états de chargement (skeletons/spinners) et notifications toast.
4. **Identité & Liens :** Toujours afficher la marque **Clément Labs** (fondée par **Clément Kouton**) et pointer les réalisations vers leurs **URLs de production live** (jamais vers des dépôts GitHub).
