# CLAUDE.md — Webgiverse

Site full-stack de l'agence **Webgiverse** (agence IA & Software fondee par KOUTON Clement, Ingenieur Genie Logiciel, Master 2 GL a l'IFRI, Benin — Cotonou / Abomey-Calavi / Lokossa, remote international & local).

## Stack
- Next.js 15 (App Router) + React 19 + TypeScript strict
- Tailwind CSS v4 (config 100 % CSS : `@custom-variant dark`, `@theme inline` dans `globals.css`)
- PostgreSQL + Prisma (6 modeles, voir `.claude/skills/postgres-prisma.md`)
- Zod (validation), bcryptjs (mots de passe), @tabler/icons-react (icones)
- Polices : Bricolage Grotesque (titres) + Inter (corps) via `next/font/google`

## Regles non negociables
1. **ZERO degradé CSS** (aucun `linear-gradient`, `radial-gradient`, `bg-gradient-to-*`, `from-*`, `via-*`, `to-*`, aucun masque degradé). Aplats purs uniquement. Voir `.claude/skills/ui-design-no-gradient.md`.
2. **Palette Webgiverse uniquement** (bleu electrique `#1D4ED8`, violet profond `#5B21B6`, bleu nuit `#172554`/`#0F172A` + tokens neutres). Aucune couleur d'une autre marque.
3. **Tout le contenu textuel est centralise** dans `src/content/site.ts` (+ `src/content/data.ts` re-exporte). Aucun texte marketing eparpille dans les composants.
4. **Aucun TODO, aucun commentaire de raccourci** (`// ...`), aucun contenu tronque : chaque composant est complet.
5. **Securite** : Zod sur toutes les entrees, sessions HMAC httpOnly, RBAC CLIENT/ADMIN, requetes Prisma parametrees, en-tetes de securite dans `next.config.ts`.

## Arborescence
- `src/content/` — donnees du site (services x12, formations x4, secteurs x9, etudes de cas, temoignages, FAQ, deck de taches, outils IA)
- `src/components/sections/` — sections de la page d'accueil
- `src/components/forms/` — formulaires clients (contact, newsletter)
- `src/components/client/` — interface espace client
- `src/actions/` — Server Actions (contact, newsletter, auth)
- `src/lib/` — prisma singleton, sessions HMAC, validateurs Zod
- `src/app/` — routes : `/services/[slug]`, `/formations/[slug]`, `/secteurs/[slug]`, `/projets`, `/ressources`, `/a-propos`, `/contact`, `/espace-client/{connexion,dashboard}`, `/api/newsletter`

## Commandes
```bash
npm install
cp .env.example .env
npm run db:push && npm run db:seed
npm run dev
```

Comptes de demonstration (apres seed) : `client@webgiverse.com` / `Demo1234!` — `admin@webgiverse.com` / `Admin1234!`

## Theme clair / sombre
Classe `.dark` ou `.light` sur `<html>`, appliquee par un script inline avant hydratation (localStorage `webgiverse-theme`), bouton `ThemeToggle` dans la Navbar. Aucun flash blanc : le script est bloquant dans `<head>`.
