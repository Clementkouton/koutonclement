/**
 * JSON-LD — injecte un bloc `<script type="application/ld+json">` (Schema.org)
 * sérialisé proprement. Server Component pur : aucune hydratation, aucune
 * empreinte JS côté client (skill seo-google).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  return (
    <script
      type="application/ld+json"
      // Contenu contrôlé : objets littéraux du code, aucune entrée utilisateur.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
