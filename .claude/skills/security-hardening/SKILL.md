---
name: security-hardening
description: Directives de sécurité web, contrôle d'accès RBAC strict, protection des API, webhooks et prévention des vulnérabilités OWASP.
---

# Sécurité Applicative & Hardening (OWASP / RBAC)

1. **Contrôle d'accès strict (RBAC) :**
   - Vérifier la session JWT (`HttpOnly`) et le rôle en base de données (`SUPER_ADMIN`, `MANAGER`, `DEVELOPER`, `SUPPORT`, `CLIENT`) côté serveur dans **chaque** Server Action et route API `/api/*`, jamais uniquement dans l'interface UI.
   - Protéger le compte `SUPER_ADMIN` principal contre toute rétrogradation, suspension ou suppression.
2. **Intégrité Financière (SasPay) :**
   - Ne jamais faire confiance à un montant envoyé par le navigateur ; toujours recalculer le prix depuis le catalogue serveur ou la facture en base.
   - Vérifier la signature HMAC-SHA256 et la fraîcheur (`<= 300s`) des webhooks SasPay et garantir l'idempotence via `WebhookEvent` dans une transaction `prisma.$transaction`.
3. **Validation des entrées & Confidentialité :**
   - Valider et nettoyer toutes les entrées utilisateur côté serveur (formulaires, paramètres, chat, devis).
   - Ne jamais exposer de stack traces, clés API (`GROQ_API_KEY`, `SASPAY_SECRET_KEY`, `DATABASE_URL`, `AUTH_SECRET`) ou détails internes dans les réponses HTTP.
4. **Cloisonnement IA (Groq) :**
   - Limiter la longueur des prompts envoyés aux routes `/api/chat` et `/api/ai/*`, et cloisonner strictement le contexte de données injecté au seul périmètre autorisé pour l'utilisateur authentifié.
