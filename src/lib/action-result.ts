// ============================================================
// CLÉMENT LABS — Contrat de retour des Server Actions
// ------------------------------------------------------------
// Toute Server Action retourne un objet sérialisable typé :
//   { ok: true, data?: T } | { ok: false, error: string }
// Jamais d'exception brute vers le client (sinon Next.js crashe
// le rendu Server Components en production — erreur « An error
// occurred in the Server Components render »).
// ============================================================

/**
 * Résultat OK — `data` est toujours JSON-sérialisable (string/number/boolean).
 * Quand un payload est déclaré (`ActionResult<{ ... }>`) `data` est garanti
 * défini côté client ; sans payload (`ActionResult`) `data` reste inaccessible.
 */
export type ActionOk<T = undefined> = [T] extends [undefined]
  ? { ok: true; data?: undefined }
  : { ok: true; data: T };

/** Résultat d'erreur — message prêt à être affiché dans un toast. */
export type ActionErr = { ok: false; error: string };

/** Union discriminée retournée par toutes les Server Actions. */
export type ActionResult<T = undefined> = ActionOk<T> | ActionErr;

/**
 * Convertit une exception capturée en message d'erreur présentable.
 * Les détails internes (stack Prisma, requêtes SQL, contraintes) ne
 * sortent JAMAIS vers le client — seuls nos messages métier passent.
 */
export function actionError(error: unknown): ActionErr {
  if (error instanceof Error) {
    const message = error.message?.trim();
    // Messages métier volontairement lancés par nos guards/actions.
    if (
      message &&
      !/^Invalid\s+`?prisma/i.test(message) &&
      !/PrismaClient/i.test(message) &&
      !/Unknown arg|Invalid input data|query.*(argument|operation)/i.test(message)
    ) {
      return { ok: false, error: message.slice(0, 300) };
    }
  }
  return { ok: false, error: "Une erreur est survenue — réessayez ou contactez le support." };
}
