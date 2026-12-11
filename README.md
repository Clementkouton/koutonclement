# Webgiverse — Portfolio & Portail Client

Portfolio public + portail client opérationnel pour **Clément Kouton** (Webgiverse) — automatisation IA, assistants virtuels et plateformes SaaS sur mesure.

- **Vitrine multipages** (design « Folioxa ») : Accueil, Projets, Services & Tarifs (avec pages détaillées `/services/[slug]`), À propos, Contact — noir profond `#0A0A0A`, cartes `#141414`, bordures `#262626`, accents `#F97316` / `#F59E0B`.
- **Portail client** (design « Finexy ») : Overview avec graphiques SVG interactifs, logs IA, abonnements & crédits, factures (prévisualisation + impression), messagerie, paramètres, vue ADMIN.
- **Auth JWT** (cookies HttpOnly, rôles `CLIENT` / `ADMIN`), **paiements SasPay** (webhook signé HMAC-SHA256), **IA Groq** (assistant vitrine), **Prisma + PostgreSQL (Neon)**.

## Stack

| Élément | Choix |
| --- | --- |
| Framework | Next.js 15 (App Router) + TypeScript strict |
| UI | Tailwind CSS v4 + Framer Motion + `@tabler/icons-react` |
| Base de données | PostgreSQL (Neon) via Prisma ORM — exclusivement |
| Auth | JWT (`jose`) en cookie HttpOnly + middleware Next.js |
| Paiements | SasPay (Mobile Money, carte, crypto, checkout hébergé + webhook signé) |
| IA | Groq (`groq-sdk`) — `openai/gpt-oss-120b` / `qwen/qwen3.8-27b` / `openai/gpt-oss-20b` |
| Déploiement | Vercel |

## Comptes de démonstration

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Client | `client@webgiverse.bj` | `demo1234` |
| Admin | `admin@webgiverse.bj` | `demo1234` |

## Démarrage rapide

```bash
npm install
# 1) Configurer .env (voir .env.example) :
#    - DATABASE_URL      : chaîne Neon PostgreSQL
#    - AUTH_SECRET       : chaîne aléatoire (openssl rand -base64 48)
#    - GROQ_API_KEY      : clé Groq (assistant vitrine)
#    - SASPAY_*          : clé marchande + secret webhook
npm run db:push     # crée le schéma sur Neon
npm run db:seed     # données de démonstration réalistes
npm run dev         # http://localhost:3000
```

## Paiements SasPay (Mobile Money, carte, crypto)

Intégration complète de l'API officielle `api.saspay.me/api/v1` (docs : docs.saspay.me, source : https://saspay.me), authentification `Authorization: Bearer ${SASPAY_SECRET_KEY}` (scope `PAYIN`/`BOTH`). Les directives d'intégration sont formalisées dans **`.claude/skills/saspay/SKILL.md`** — toute modification des paiements doit les suivre.

| Scénario | Flux |
|---|---|
| 1. Mobile Money direct (Softpay) | `GET /countries/` + `/networks/` → push USSD sur le téléphone → écran d'attente avec polling 3 s sur la route de statut → `SUCCESS`/`FAILED` |
| 2. Carte / crypto / page hébergée | Softpay avec `network = card\|crypto` (**`return_url` obligatoire**, sinon 422) ou `POST /checkout-sessions/` → redirection `checkout_url` → confirmation serveur uniquement |
| 3. Facture / lien admin | « Payer cette facture » dans `/dashboard/invoices` ou génération d'un lien checkout depuis l'espace admin (`/dashboard/admin` → Factures & liens SasPay) → webhook → `Invoice.status = PAID` |
| 4. Échecs, expiration, annulation | Chaque tentative = une ligne `Transaction` (référence `WGV-PAY-…` + `Idempotency-Key` UUID v4) ; bouton **« Réessayer avec un autre numéro ou moyen de paiement »** = nouvelle tentative, même facture |

**Sécurité — règles appliquées :**
- Montant **recalculé côté serveur** (registre `src/lib/payments.ts` ou facture en base), jamais depuis le navigateur.
- Webhook `POST /api/webhooks/saspay` : HMAC-SHA256 sur `timestamp + "." + corps brut` (en-têtes `X-Webhook-*`), âge du timestamp ≤ 300 s, comparaison en temps constant ; `404` si la transaction interne n'est pas encore liée (SasPay réessaie jusqu'à 2 h).
- **Idempotence** : `Idempotency-Key` sur softpay/retry ; table `WebhookEvent` (contrainte unique) + règlement dans la **même transaction Prisma** → un renvoi du webhook ne crédite jamais deux fois. `/checkout-sessions/` ne supportant pas l'idempotence SasPay, la déduplication est faite applicativement (session récente réutilisée).
- **Zéro livraison côté client** : la redirection `return_url` n'est jamais créditant ; la réconciliation se fait par le webhook signé **ou** la revérification gateway (`GET /payments/{id}/verify/`, `GET /checkout-sessions/{id}/status/`) via le polling statut — les deux passent par `settleTransaction()` atomique (`ActivityLog` + crédits + plan + facture).
- Validation E.164 du téléphone (`+22997505050`), codes réseau vérifiés contre le catalogue pays/réseaux (cache 1 h + instantané statique hors-ligne).

Routes : `/api/payments/saspay/initiate`, `/api/payments/saspay/status/[reference]`, `/api/payments/saspay/countries`, `/api/payments/saspay/payment-link` (admin), `/api/webhooks/saspay`.
Test local sans compte SasPay : `node scripts/mock-saspay.mjs` (gateway simulé sur 127.0.0.1:9400, `SASPAY_BASE_URL=http://127.0.0.1:9400/api/v1`) puis `node scripts/saspay-smoke.mjs` (32 vérifications : scénarios 1→4, idempotence, réconciliation, anti double-clic).

## Assistant IA (Groq)

`POST /api/chat` — moteur **Groq exclusivement** (`groq-sdk`, `GROQ_API_KEY`) : modèle principal `openai/gpt-oss-120b`, secours `qwen/qwen3.8-27b` puis `openai/gpt-oss-20b` (toujours côté Groq). Le prompt système restreint les réponses aux informations réelles de la vitrine (services, tarifs, délais, plateformes) et refuse d'inventer. Sans `GROQ_API_KEY`, la route répond `503` et le widget flottant retombe sur ses réponses locales déterministes — aucun autre fournisseur LLM n'est appelé.

## Structure

```
src/
  app/
    (marketing)/        # vitrine publique : /, /projects, /projects/[slug], /services, /services/[slug], /about, /contact
    (auth)/             # /login, /register
    dashboard/          # portail client (Finexy) : overview, activity, wallets, invoices, inbox, settings, admin
    api/
      auth/             # login, register, logout, me
      chat/             # assistant vitrine (Groq exclusif)
      contact/          # formulaire de contact (persistance DB)
      quotes/           # demandes de devis / souscription
      payments/saspay/  # initiate, status/[reference], countries, payment-link (admin)
      webhooks/
        saspay/         # webhook signé HMAC-SHA256 + idempotence (SasPay)
  lib/                  # db, jwt, auth, utils, content, saspay, payments, settlement
  components/
    marketing/          # navbar glassmorphism, hero, pricing, widget IA, pages services détaillées…
    dashboard/          # shell (sidebar + ⌘K + thème), graphiques SVG, vues métier
    payments/           # payment-dialog (Softpay USSD, redirection, polling, retry)
  middleware.ts         # protection /dashboard/* + restriction /dashboard/admin (rôle ADMIN)
.claude/skills/saspay/  # directives officielles d'intégration SasPay (https://saspay.me)
prisma/
  schema.prisma         # PostgreSQL / Neon — User, Invoice, Transaction, ActivityLog, WebhookEvent…
  seed.mjs              # données de démonstration
scripts/                # mock-saspay.mjs (gateway simulé) + saspay-smoke.mjs (32 vérifications)
```

## Points d'attention (à personnaliser)

- `lib/content.ts` → `OWNER` : e-mail, WhatsApp et LinkedIn sont des **valeurs à remplacer** par les coordonnées définitives (marquées `NOTE` dans le code).
- SasPay : définir `SASPAY_SECRET_KEY`, `SASPAY_WEBHOOK_SECRET`, `SASPAY_BASE_URL` (voir `.env.example`) et déclarer l'URL du webhook (`/api/webhooks/saspay`) dans le dashboard SasPay — le secret de signature n'est affiché qu'une seule fois.
- Groq : définir `GROQ_API_KEY` (console Groq) pour activer l'assistant vitrine.
- Comptes de démo : modifier les mots de passe avant toute mise en production réelle.
