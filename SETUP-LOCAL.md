# SETUP — Démarrage rapide (PostgreSQL)

Ce projet requiert **PostgreSQL** (Neon en production) — exclusivement, aucun autre moteur n'est pris en charge.

## 1. Prérequis

- Node.js ≥ 20
- PostgreSQL 14+ (local, Docker ou Neon en production)

## 2. Installation

```bash
npm install          # installe les dépendances et génère le client Prisma
cp .env.example .env # puis remplir les valeurs (voir ci-dessous)
```

## 3. Variables d'environnement (`.env`)

```bash
# Base PostgreSQL — exemple local :
DATABASE_URL="postgresql://postgres:VOTRE_MDP@127.0.0.1:5432/webgiverse"

# Secret JWT — générer avec :
#   openssl rand -base64 48
AUTH_SECRET="..."

# Assistant vitrine (Groq) :
GROQ_API_KEY="gsk_..."

# Paiements SasPay :
SASPAY_BASE_URL="https://saspay.me"
SASPAY_SECRET_KEY="sk_test_..."
SASPAY_WEBHOOK_SECRET="dev-saspay-webhook-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 4. Base de données + données de démo

```bash
npm run db:push      # crée le schéma (User, Invoice, Transaction, WebhookEvent, …)
npm run db:seed      # données de démonstration réalistes
```

## 5. Lancer

```bash
npm run dev          # http://localhost:3000
```

### Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Client | `client@webgiverse.bj` | `demo1234` |
| Admin | `admin@webgiverse.bj` | `demo1234` |

## 6. PostgreSQL local sans root (astuce sandbox/CI)

Si vous ne pouvez pas installer PostgreSQL système, utilisez des binaires embarqués :

```bash
mkdir pgtools && cd pgtools && npm init -y && npm i @embedded-postgres/linux-x64
NATIVE=node_modules/@embedded-postgres/linux-x64/native
$NATIVE/bin/initdb -D ../db/pgdata -U postgres -A trust -E UTF8 --locale=C
$NATIVE/bin/pg_ctl -D ../db/pgdata -o "-p 5432 -c listen_addresses=127.0.0.1" -l ../db/pgdata/pg.log start
# puis créer la base « webgiverse » (psql ou client node), et DATABASE_URL=postgresql://postgres@127.0.0.1:5432/webgiverse
```

## 7. Paiements SasPay en local (mock, sans compte SasPay)

Variables dans `.env` (voir `.env.example`) :

```bash
SASPAY_SECRET_KEY="dev-saspay-secret-key"          # n'importe quelle valeur en dev mock
SASPAY_WEBHOOK_SECRET="dev-saspay-webhook-secret"  # signe les webhooks de test
SASPAY_BASE_URL="http://127.0.0.1:9400/api/v1"     # gateway simulé
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Lancer le gateway simulé puis la suite de vérifications (32 tests) :

```bash
node scripts/mock-saspay.mjs &   # ports : mock 9400, app 3000
node scripts/saspay-smoke.mjs    # scénarios 1→4, idempotence webhook, réconciliation, anti double-clic
```

Comportements du mock pilotés par le numéro de téléphone : `…00` → virement bancaire, `…01` → échec (solde insuffisant), `…02` → long PENDING, autre → push USSD confirmé après 9 s.

### Tester le webhook SasPay (dev)

```bash
BODY='{"event":"transaction.success","data":{"id":"pay_test_1","status":"SUCCESS","metadata":{"reference":"WGV-PAY-XXXXXXXX-XXXXXXXX"}}}'
TS=$(date +%s)
SIG=$(printf '%s.%s' "$TS" "$BODY" | openssl dgst -sha256 -hmac "dev-saspay-webhook-secret" -hex | sed 's/^.* //')
curl -X POST http://localhost:3000/api/webhooks/saspay \
  -H 'Content-Type: application/json' \
  -H "x-webhook-timestamp: $TS" \
  -H "x-webhook-signature: $SIG" \
  -H "x-webhook-event: transaction.success" \
  -d "$BODY"
# → {"received":true,"outcome":"processed","action":"settled"} — crédits / facture mis à jour en base
```

En production : `SASPAY_BASE_URL="https://saspay.me"` (normalisé vers l'API live) ou `"https://sandbox-api.saspay.me/api/v1"` (sandbox), et déclarer `/api/webhooks/saspay` dans le dashboard SasPay.

## 8. Typecheck & production

```bash
npm run typecheck    # tsc --noEmit — doit sortir sans erreur
npm run build        # prisma generate + next build
```

## 9. Déploiement (Vercel)

- Définir `DATABASE_URL` (Neon, `sslmode=require`), `AUTH_SECRET`, `GROQ_API_KEY`, `SASPAY_SECRET_KEY`, `SASPAY_WEBHOOK_SECRET`, `SASPAY_BASE_URL`, `NEXT_PUBLIC_APP_URL`
- `npm run db:push` une fois sur la base Neon
- Déclarer l'URL de webhook SasPay vers `/api/webhooks/saspay`
