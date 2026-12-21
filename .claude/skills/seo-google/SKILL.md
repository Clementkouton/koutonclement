---
name: seo-google
description: Directives complètes de SEO technique, métadonnées dynamiques Next.js, données structurées JSON-LD Schema.org, sitemap.xml et robots.txt pour Google.
---

# SEO Technique & Référencement Google (Clément Labs)

1. **Métadonnées Complètes :** Définir `metadataBase` dans `src/app/layout.tsx` et un `metadata` / `generateMetadata()` unique sur chaque page publique avec `title` (< 60 car.), `description` (140–160 car.), `alternates.canonical`, `openGraph` et `twitter` (`summary_large_image`).
2. **Données Structurées JSON-LD (`Schema.org`) :** Injecter `Person` + `Organization` (**Clément Kouton** / **Clément Labs**, Abomey-Calavi / Cotonou, Bénin) sur l'accueil et À propos, `Service` + `FAQPage` sur les services, et `SoftwareApplication` sur les fiches projets.
3. **Exploration & Indexation :** Générer dynamiquement `src/app/robots.ts` (autorisant les pages publiques et bloquant `/dashboard`, `/api`, `/login`, `/register`) et `src/app/sitemap.ts` incluant toutes les pages statiques et dynamiques (`/services/[slug]`, `/projects/[slug]`, `/devis`).
4. **HTML Sémantique & Performance :** Un seul `<h1>` par page, hiérarchie stricte `<h2>` → `<h3>`, attributs `alt` descriptifs sur toutes les images.
