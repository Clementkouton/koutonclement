# Webgiverse — Site de l'agence (Next.js 15)

Site full-stack de l'agence **Webgiverse** (agence IA & Software fondée par KOUTON Clément, Ingénieur en Génie Logiciel, Master 2 GL à l'IFRI, Bénin — Cotonou / Abomey-Calavi / Lokossa, remote international & local).

Stack : **Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · PostgreSQL + Prisma · Zod · bcryptjs · @tabler/icons-react**

## Démarrage rapide

### 1. Prérequis
- Node.js >= 18.18
- Une base PostgreSQL. Deux options :
  - **Docker local** :
    ```bash
    docker run --name webgiverse-db -e POSTGRES_USER=webgiverse -e POSTGRES_PASSWORD=webgiverse -e POSTGRES_DB=webgiverse -p 5432:5432 -d postgres:16
    ```
  - **Base managée** (Neon, Supabase, RDS...) : copiez l'URL de connexion fournie.

### 2. Installation
```bash
npm install
cp .env.example .env
```
Éditez `.env` :
- `DATABASE_URL` : votre URL PostgreSQL
- `AUTH_SECRET` : générez avec `openssl rand -base64 32`

### 3. Base de données
Pas de PostgreSQL installé ? `docker compose up -d` démarre une base prête à l'emploi
(utilisateur, mot de passe et base : webgiverse — l'URL correspondante est déjà dans `.env.example`).

Note : sur un accès HTTP en réseau local (ex. http://192.168.x.x:3000), le cookie de session
ne pose pas problème — il n'est marqué Secure que si le site est servi en HTTPS.

```bash
npm run db:push      # crée les tables (ou: npm run db:migrate pour des migrations versionnées)
npm run db:seed      # données de démonstration (comptes, projets, études de cas, outils IA)
```

### 4. Lancer
```bash
npm run dev          # http://localhost:3000
```
Production : `npm run build && npm run start`

## Comptes de démonstration (après seed)

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Client | `client@webgiverse.com` | `Demo1234!` |
| Admin | `admin@webgiverse.com` | `Admin1234!` |

Connectez-vous sur `/espace-client/connexion` (bloc « app-sign-in » : SSO prêt à brancher, validation champ par champ, « Se souvenir de moi » 30 jours, compte démo pré-remplissable). Le portail suit le template « Finexy finance dashboard » : sidebar, palette de commandes ⌘K, cloche de notifications et 6 écrans — Vue d'ensemble (cartes de stats + sparklines, barres empilées, donut), Mes projets, Activité agents, Factures, Messages, Paramètres. Les graphiques sont des SVG à aplats purs ; les données démo vivent dans `src/content/portal.ts` et servent de repli quand la base n'est pas connectée (RBAC : chaque client ne voit que ses projets).

## Contenu du projet

| Chemin | Rôle |
| --- | --- |
| `.claude/skills/` + `CLAUDE.md` | Règles du projet (zéro dégradé, palette, sécurité, Prisma) |
| `prisma/schema.prisma` | 6 modèles : User, Project, LeadRequest, CaseStudy, AiTool, NewsletterSubscriber |
| `prisma/seed.ts` | Données de démonstration (upsert, idempotent) |
| `src/content/site.ts` + `src/content/data.ts` + `src/content/offers.ts` | **Tout le contenu textuel** centralisé (12 services, 4 formations, 9 secteurs, études de cas, témoignages, FAQ, deck de tâches, outils IA, guides, tarifs FCFA, offres, garanties, valeurs, historique) |
| `src/content/portal.ts` | Données de démonstration du Portail Client (stats, exécutions agents, factures, messages) |
| `src/app/page.tsx` | Page d'accueil : 14 sections (Hero, garanties, Live Task Deck, chat d'équipe, bento services, orbites d'intégrations, process, projets, secteurs, offres, sécurité, témoignages, FAQ, CTA) |
| `src/app/services` | Liste des 12 services + 3 offres détaillées |
| `src/app/services/[slug]` | 12 pages services dynamiques (avec tarifs, durées et engagements) |
| `src/app/formations` | Liste des 4 formations (tarifs, sessions) |
| `src/app/formations/[slug]` | 4 pages formations (programme détaillé + tarif et prochaine session) |
| `src/app/secteurs` | Liste des 9 secteurs |
| `src/app/secteurs/[slug]` | 9 pages secteurs (défis, solutions, KPIs, exemple de projet livré) |
| `src/app/projets` | Études de cas avec métriques |
| `src/app/ressources` | Guides avec plans détaillés, annuaire d'outils IA, newsletter |
| `src/app/a-propos` | Fondateur, chiffres, histoire, valeurs, promesse |
| `src/app/contact` | Formulaire de leads (Zod → table LeadRequest, rate-limit 5 req/10 min) + canaux de contact |
| `src/app/espace-client` | Portail client : connexion + 6 écrans (shell Finexy, sessions HMAC httpOnly, RBAC) |
| `src/app/api/newsletter` | API POST d'inscription newsletter |
| `src/actions/` | Server Actions : contact, newsletter, auth |
| `src/lib/` | Prisma singleton, sessions HMAC-SHA256, validateurs Zod, rate-limit |

## Design system (à respecter)

- **Zéro dégradé CSS** : aucun `linear-gradient`/`radial-gradient`/`bg-gradient-to-*`, aplats purs uniquement.
- **Palette Webgiverse** : bleu électrique `#1D4ED8` (hover `#1E40AF`), violet profond `#5B21B6` (hover `#4C1D95`), bleu nuit `#172554`/`#0F172A`. Tokens neutres définis dans `src/app/globals.css` (`@theme inline`), thème clair/sombre via classe `html.dark`.
- Titres : Bricolage Grotesque — corps : Inter (next/font). Icônes : Tabler.

## Sécurité intégrée

- Validation Zod stricte de toutes les entrées (`src/lib/validators.ts`)
- Sessions signées HMAC-SHA256, cookie httpOnly/sameSite/secure, comparaison à temps constant
- Mots de passe bcrypt (10 rounds), erreurs de connexion génériques
- Rate-limit en mémoire : contact (5/10 min), newsletter (5/10 min), connexion (8/10 min)
- RBAC : le dashboard ne renvoie que les projets du user authentifié
- En-têtes de sécurité : CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy (`next.config.ts`)
- Requêtes 100 % paramétrées via Prisma

## À personnaliser avant la mise en ligne

- `siteConfig` dans `src/content/site.ts` : email, téléphone, ville, URL du site.
- Les témoignages (`src/content/data.ts`) sont rédigés à partir des projets livrés : à faire valider par les clients concernés avant publication.
- Les guides de `/ressources` sont marqués « Bientôt disponible » : publiez-les au fur et à mesure.
- Configurer un service d'envoi d'email pour notifier les nouvelles demandes de contact (la table `LeadRequest` les stocke déjà).

## Commandes utiles

```bash
npm run db:studio    # inspecter les données
npm run db:seed      # re-seed (idempotent)
npm run db:migrate -- --name init   # migration versionnée initiale
npm run lint         # ESLint
```
