# CLAUDE.md — Clément Labs / Webgiverse

## Skills & Règles d'Ingénierie Obligatoires
Avant toute génération ou modification de code, applique strictement les directives des skills locaux :
- `.claude/skills/design-anti-slop/SKILL.md` (composants natifs niveau 21st.dev — Framer Motion + Tailwind v4 — charte chromatique stricte, zéro AI slop)
- `.claude/skills/seo-google/SKILL.md` (métadonnées Next.js, JSON-LD Schema.org, robots.ts / sitemap.ts, balises canonical)
- `.claude/skills/anti-vibe-coding/SKILL.md` (zéro TODO, TypeScript strict, try/catch, sérialisation)
- `.claude/skills/ui-ux-design-system/SKILL.md` (design system dark/light, ergonomie, branding Clément Labs)
- `.claude/skills/unslop-design/SKILL.md` (artisanat UI/UX, zéro cliché AI slop, hiérarchie typographique et finitions studio)
- `.claude/skills/security-hardening/SKILL.md` (en-têtes HTTP, RBAC serveur, validation Zod, sécurité paiements & IA)
- `.claude/skills/postgres-neon-prisma/SKILL.md` (PostgreSQL/Neon exclusif, transactions atomiques)
- `.claude/skills/saspay/SKILL.md` (intégration officielle des paiements SasPay)

Règles de projet pour Claude Code — identiques à `AGENTS.md` (voir ce fichier pour le détail).

1. **Base de données : PostgreSQL (Neon) + Prisma exclusivement** — aucune variante
   SQLite, aucun autre moteur. Voir `src/lib/db.ts` (garde au démarrage) et
   `prisma/schema.prisma` (provider verrouillé).
2. **IA : Groq exclusivement** via `groq-sdk` (`GROQ_API_KEY`, modèles
   `openai/gpt-oss-120b` / `qwen/qwen3.8-27b` / `openai/gpt-oss-20b`) — route `/api/chat`.
3. **Paiements : SasPay uniquement** — suivre `.claude/skills/saspay/SKILL.md`
   (source officielle : https://saspay.me) avant toute modification des routes
   `/api/payments/saspay/*`, du webhook `/api/webhooks/saspay` ou de
   `src/components/payments/payment-dialog.tsx`.
4. Vérifications obligatoires avant livraison : `npx prisma validate`,
   `npx prisma generate`, `npx tsc --noEmit`, `npm run build` — zéro erreur.
