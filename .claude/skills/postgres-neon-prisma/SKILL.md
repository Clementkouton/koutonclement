---
name: postgres-neon-prisma
description: Bonnes pratiques Prisma ORM sur PostgreSQL (Neon Serverless), migrations sûres et transactions atomiques.
---

# Architecture PostgreSQL / Neon & Prisma

1. **PostgreSQL Exclusif :** Utiliser uniquement `provider = "postgresql"` avec `DATABASE_URL` pointant vers Neon. Aucune dépendance, configuration ou fallback SQLite n'est toléré.
2. **Types Natifs & Indexation :**
   - Utiliser `@db.Text` pour les contenus longs et messages, `@db.JsonB` pour les métadonnées et journaux d'audit (`AuditLog`).
   - Ajouter des index (`@@index`) sur les colonnes fréquemment filtrées (`userId`, `status`, `reference`, `createdAt`).
3. **Transactions Atomiques :** Utiliser `prisma.$transaction` dès qu'une opération modifie plusieurs tables liées (conversion devis → facture, règlement SasPay, ajout crédits + journalisation `AuditLog`).
