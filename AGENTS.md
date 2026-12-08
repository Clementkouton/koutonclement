# AGENTS.md — Clément Labs / Webgiverse

Instructions pour tout agent (Claude, Cursor, Codex…) travaillant sur ce dépôt.

## Stack verrouillée (aucune exception sans demande explicite du propriétaire)

1. **Base de données : PostgreSQL (Neon) + Prisma ORM — exclusivement.**
   - `prisma/schema.prisma` : `provider = "postgresql"` uniquement, types natifs
     `@db.Text` / `@db.JsonB`, enums natifs.
   - `src/lib/db.ts` : singleton `PrismaClient` sur `DATABASE_URL`, erreur explicite au
     démarrage si la variable est absente ou ne commence pas par `postgres://` / `postgresql://`.
   - Interdit : toute variante SQLite (`better-sqlite3`, `@libsql/client`,
     `@prisma/adapter-libsql`, `file:./*.db`) et tout autre moteur.

2. **IA : Groq exclusivement (`groq-sdk`).**
   - Assistant vitrine : `POST /api/chat` (modèles `llama-3.3-70b-versatile`,
     `mixtral-8x7b-32768`, clé `GROQ_API_KEY`). Le widget (`ai-widget.tsx`) retombe sur
     des réponses locales si Groq est indisponible — jamais sur un autre fournisseur.

3. **Paiements : SasPay, piloté par le skill officiel.**
   - LIRE ET SUIVRE `.claude/skills/saspay/SKILL.md` (source : https://saspay.me)
     AVANT toute modification d'une route de paiement, du webhook ou du `PaymentDialog`.
   - Interdit : toute autre passerelle (Chariow, KKiaPay, Stripe…). Les seules mentions
     « Chariow » admises décrivent les plateformes CLIENTS (Webgiverse Tools / Drop)
     dans `src/lib/content.ts` — jamais la logique de paiement de ce projet.

## Conventions

- Français pour tous les contenus visibles ; messages d'commit en conventional commits.
- Montants : XOF/FCFA côté serveur (`resolveProduct`), jamais depuis le navigateur.
- Test local des paiements : `node scripts/mock-saspay.mjs` + `node scripts/saspay-smoke.mjs`.
- Vérifications avant toute livraison : `npx prisma validate`, `npx prisma generate`,
  `npx tsc --noEmit`, `npm run build` — zéro erreur.
