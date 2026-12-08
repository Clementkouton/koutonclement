# CLAUDE.md — Clément Labs / Webgiverse

Règles de projet pour Claude Code — identiques à `AGENTS.md` (voir ce fichier pour le détail).

1. **Base de données : PostgreSQL (Neon) + Prisma exclusivement** — aucune variante
   SQLite, aucun autre moteur. Voir `src/lib/db.ts` (garde au démarrage) et
   `prisma/schema.prisma` (provider verrouillé).
2. **IA : Groq exclusivement** via `groq-sdk` (`GROQ_API_KEY`, modèles
   `llama-3.3-70b-versatile` / `mixtral-8x7b-32768`) — route `/api/chat`.
3. **Paiements : SasPay uniquement** — suivre `.claude/skills/saspay/SKILL.md`
   (source officielle : https://saspay.me) avant toute modification des routes
   `/api/payments/saspay/*`, du webhook `/api/webhooks/saspay` ou de
   `src/components/payments/payment-dialog.tsx`.
4. Vérifications obligatoires avant livraison : `npx prisma validate`,
   `npx prisma generate`, `npx tsc --noEmit`, `npm run build` — zéro erreur.
