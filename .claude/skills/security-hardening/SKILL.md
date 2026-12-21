---
name: security-hardening
description: Règles strictes de sécurité applicative, en-têtes HTTP, RBAC serveur, validation Zod, anti-spam, protection des webhooks SasPay et cloisonnement IA Groq.
---

# Sécurité Applicative & Hardening (Clément Labs)

1. **En-têtes HTTP de Sécurité (`next.config.ts`) :** Configurer systématiquement `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` et `Strict-Transport-Security`.
2. **Contrôle d'Accès Strict (RBAC) & Sessions :**
   - Cookies JWT `HttpOnly`, `Secure` (en production), `SameSite=Lax`.
   - Vérifier la session et le rôle en base (`SUPER_ADMIN`, `MANAGER`, `DEVELOPER`, `SUPPORT`, `CLIENT`) côté serveur dans **chaque** Server Action et route API `/api/*`, jamais uniquement dans l'UI.
   - Protéger le compte `SUPER_ADMIN` principal contre toute rétrogradation, suspension ou suppression.
3. **Intégrité Financière (SasPay) :** Recalculer le montant exclusivement côté serveur, vérifier la signature HMAC-SHA256 (`<= 300s`) de `/api/webhooks/saspay` et garantir l'idempotence via `WebhookEvent` dans une transaction `prisma.$transaction`.
4. **Validation, Rate-Limiting & Confidentialité :** Valider toutes les entrées (`/api/contact`, `/api/quotes`, `/api/chat`, `/api/auth/*`) avec **Zod**, limiter les requêtes abusives et ne jamais exposer de stack traces ni de clés secrètes (`GROQ_API_KEY`, `SASPAY_SECRET_KEY`, `DATABASE_URL`, `AUTH_SECRET`).
5. **Cloisonnement IA (Groq) :** Limiter la longueur des prompts envoyés aux routes `/api/chat` et `/api/ai/*`, et cloisonner strictement le contexte de données injecté au seul périmètre autorisé pour l'utilisateur authentifié.
