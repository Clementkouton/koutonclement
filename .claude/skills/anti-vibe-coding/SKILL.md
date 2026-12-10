---
name: anti-vibe-coding
description: Règles strictes d'ingénierie logicielle pour éliminer le code bâclé, les placeholders, les erreurs non gérées et les régressions TypeScript.
---

# Règles Anti-Vibe-Coding & Qualité Ingénierie

1. **Zéro Placeholder :** Interdiction absolue d'écrire `// TODO`, `// à implémenter`, des fonctions vides ou des données factices codées en dur là où une requête base de données ou une logique métier est attendue. Chaque fonctionnalité doit être codée de bout en bout.
2. **TypeScript Strict (Zéro `any`) :** Ne jamais utiliser `any` ni `@ts-ignore`. Typer explicitement toutes les props, réponses d'API, payloads JSON et retours de Server Actions.
3. **Gestion d'erreurs systématique :**
   - Toute Server Action Next.js doit être encapsulée dans un bloc `try / catch` et retourner un objet sérialisable `{ ok: true, data?: ... } | { ok: false, error: string }`. Ne jamais laisser une exception brute provoquer un crash *Server Components render* en production.
   - Toute route API doit valider ses entrées et renvoyer des codes HTTP explicites (`400`, `401`, `403`, `404`, `500`).
4. **Sérialisation Next.js :** Convertir systématiquement les objets `Date`, `Decimal` ou `BigInt` de Prisma (`.toISOString()`, `Number()`) avant de les passer d'un Server Component vers un Client Component.
5. **Validation obligatoire avant de conclure :** Toujours exécuter `npx prisma generate`, `npx tsc --noEmit` et `npm run build` après toute modification de code.
