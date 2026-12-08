---
name: saspay
description: >
  Intégration officielle SasPay (https://saspay.me — docs : docs.saspay.me) pour
  Clément Labs / Webgiverse : Mobile Money, carte bancaire, crypto et checkout
  hébergé. Toute logique de paiement du projet DOIT suivre les règles de ce
  skill — aucune autre passerelle (Chariow, KKiaPay, Stripe…) n'est autorisée.
---

# Skill SasPay — paiements Clément Labs (source officielle : https://saspay.me)

## 1. Principes non négociables

1. **SasPay exclusivement.** Les souscriptions de packs (`/services`), les recharges
   de crédits (`/dashboard/wallets`), le règlement de factures (`/dashboard/invoices`)
   et les liens de paiement admin (`/dashboard/admin`) passent tous par SasPay.
2. **Le montant n'est JAMAIS lu depuis le navigateur.** Il est recalculé côté serveur
   depuis le registre (`src/lib/payments.ts`) ou la facture en base (`prisma.$transaction`).
3. **La confirmation n'arrive JAMAIS d'une redirection.** Seuls le webhook signé ou la
   revérification gateway (`/verify/`, `/checkout-sessions/{id}/status/`) crédètent un
   compte ou passent une facture en `PAID` — via `settleTransaction()` atomique.
4. **Chaque tentative est journalisée** dans la table `Transaction` (référence
   `WGV-PAY-…`) — les échecs conservent leur trace et le bouton « Réessayer » crée une
   NOUVELLE tentative avec une NOUVELLE `Idempotency-Key`, sur la même facture.

## 2. Environnement (`.env`)

```env
SASPAY_BASE_URL="https://saspay.me"        # normalisé vers …/api/v1 (sandbox : https://sandbox-api.saspay.me/api/v1)
SASPAY_SECRET_KEY="sk_test_..."            # clé marchande, scope PAYIN ou BOTH
SASPAY_WEBHOOK_SECRET="whsec_..."          # signature webhooks — affiché une seule fois
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 3. Transport & authentification

- Base API : `${SASPAY_BASE_URL}` (+ `/api/v1` si domaine de marque), timeout 15 s.
- Header `Authorization: Bearer ${SASPAY_SECRET_KEY}` (endpoints publics `GET /countries/` : sans auth).
- Header `Idempotency-Key` (UUID v4, ≤ 255 caractères) OBLIGATOIRE sur
  `POST /payments/softpay/` et `POST /payments/{id}/retry/`.
- ⚠️ `POST /checkout-sessions/` ne supporte PAS `Idempotency-Key` : la déduplication
  est faite applicativement (session récente réutilisée, fenêtre 15 min).
- Enveloppe : succès `{ success, data, code }` (ou corps plat pour softpay 201) ;
  erreur `{ success: false, error: { message, code } | { champ: [...] } }` — mapper via
  `saspayUserMessage()` (`src/lib/saspay.ts`).

## 4. Endpoints utilisés

| Endpoint | Usage |
|---|---|
| `GET /countries/` | catalogue des pays (ISO2, devise) — public |
| `GET /networks/` | réseaux par pays (ex. Bénin : `mtn_bj`, `moov_bj`, `celtiis_bj`) — paginé |
| `POST /payments/softpay/` | paiement direct — push USSD, redirection ou compte virtuel |
| `GET /payments/{id}/` | statut mémorisé |
| `GET /payments/{id}/verify/` | revérification gateway (statut PENDING uniquement) |
| `POST /payments/{id}/retry/` | rejoue un paiement FAILED (nouvelle Idempotency-Key) |
| `POST /checkout-sessions/` | page de paiement hébergée (carte, crypto, multi-moyens) |
| `GET /checkout-sessions/{id}/status/` | statut de session (toujours revérifier) |

## 5. Les 4 scénarios (implémentation : `src/app/api/payments/saspay/initiate/route.ts`)

1. **Mobile Money direct (Softpay / push USSD)** — pays + réseau + téléphone E.164
   (`+229…`, normalisation `normalizePhone()`), `Idempotency-Key` UUID v4, écran
   d'attente USSD avec polling toutes les 3 s sur
   `/api/payments/saspay/status/[reference]`. Branches de réponse : compte virtuel
   (`bank_transfer`), redirection (`checkout_url` non vide) ou push USSD (`instructions`).
2. **Carte bancaire / crypto / checkout hébergé** — `return_url` OBLIGATOIRE
   (`${NEXT_PUBLIC_APP_URL}/dashboard/invoices?payment=callback`, ou `/dashboard/wallets?payment=callback`
   pour plans/crédits) et téléphone valide pour `network = "card" | "crypto"`, ou
   `POST /checkout-sessions/` puis redirection vers `checkout_url`.
3. **Factures & recharges** — montant relu depuis la base (`Invoice` / registre) ;
   liaison atomique `Invoice` ↔ `Transaction` ; règlement dans la même transaction
   Prisma que l'insertion du `WebhookEvent`.
4. **Échecs, expirations & retries** — statuts `FAILED`/`EXPIRED`/`CANCELED` journalisés
   (`failureReason`), bouton « Réessayer avec un autre numéro ou moyen de paiement » =
   nouvelle ligne `Transaction` (nouvelle Idempotency-Key), même facture/produit.

## 6. Webhook `POST /api/webhooks/saspay` — sécurité bancaire

1. **Secret obligatoire** (`SASPAY_WEBHOOK_SECRET`) — aucun mode décompliqué en prod.
2. **HMAC-SHA256** hex du corps BRUT : `HMAC(secret, timestamp + "." + rawBody)` —
   en-têtes `X-Webhook-Signature`, `X-Webhook-Timestamp`, `X-Webhook-Event`.
3. **Fraîcheur ≤ 300 s** (`Math.abs(now - ts) > 300` → 401) — anti-rejeu.
4. **Comparaison en temps constant** (`crypto.timingSafeEqual`).
5. **Idempotence** : table `WebhookEvent` (`eventId` unique, ex. `transaction.success:<id>`)
   + règlement dans la MÊME transaction Prisma → un renvoi (SasPay réessaie 5 fois / 2 h)
   ne crédite JAMAIS deux fois. Doublon → `200 { outcome: "duplicate" }` ;
   transaction inconnue → `404` (SasPay réessaiera).

## 7. Effets métier du règlement (`src/lib/settlement.ts`)

- `SUCCESS` : facture → `PAID` ; `CREDITS` → incrément `creditsTotal` ;
  `PLAN` → `planStatus = "active"`, `planRenewsAt +30 j`, crédits du plan ajoutés ;
  `ActivityLog` `payment.success`. Les crédits ne sont JAMAIS octroyés avant paiement
  (register crée le compte en `pending_payment`, `creditsTotal = 0`).
- `FAILED`/`EXPIRED`/`CANCELED` : rien n'est crédité, `ActivityLog` `payment.failed`.

## 8. Carte du code

| Fichier | Rôle |
|---|---|
| `src/lib/saspay.ts` | client API typé (transport, enveloppe, erreurs, idempotence) |
| `src/lib/payments-public.ts` | constantes sûres navigateur (plans, packs, labels) |
| `src/lib/payments.ts` | registre serveur (montants, E.164, `return_url`, références) |
| `src/lib/settlement.ts` | règlement atomique & idempotent (webhook + polling) |
| `src/app/api/payments/saspay/*` | initiate, status/[reference], countries, payment-link (admin) |
| `src/app/api/webhooks/saspay/route.ts` | réception signée des événements |
| `src/components/payments/payment-dialog.tsx` | UI client (4 scénarios, polling 3 s, retry) |
| `scripts/mock-saspay.mjs` + `scripts/saspay-smoke.mjs` | gateway simulé + 32 vérifications |

## 9. Golden rules pour tout agent/modification

- Ne jamais introduire une autre passerelle ni un `provider` alternatif dans le schéma.
- Ne jamais faire confiance à `return_url`, au statut mémorisé ou au navigateur pour créditer.
- Toute nouvelle route de paiement : montant serveur + Idempotency-Key + journal `Transaction`.
- Tester : `node scripts/mock-saspay.mjs` puis `node scripts/saspay-smoke.mjs` (32 vérifications).
