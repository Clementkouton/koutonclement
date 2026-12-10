"use client";

import { useMemo, useState } from "react";
import { aiTools } from "@/content/site";
import { IconSearch, IconX } from "@tabler/icons-react";

/* Annuaire des outils IA — filtrable par catégorie et par recherche texte.
   Les 24 outils vivent dans src/content/data.ts (aiTools). */

export function AiToolExplorer() {
  const [category, setCategory] = useState<string>("Tous");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => ["Tous", ...Array.from(new Set(aiTools.map((tool) => tool.category)))],
    []
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return aiTools.filter((tool) => {
      const matchCategory = category === "Tous" || tool.category === category;
      const matchQuery =
        normalized.length === 0 ||
        tool.name.toLowerCase().includes(normalized) ||
        tool.description.toLowerCase().includes(normalized) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(normalized));
      return matchCategory && matchQuery;
    });
  }, [category, query]);

  return (
    <div>
      {/* Barre de recherche */}
      <div className="relative">
        <IconSearch className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher un outil, un usage, un mot-clé..."
          aria-label="Rechercher dans l'annuaire des outils IA"
          className="h-12 w-full rounded-2xl border border-line bg-background pl-11 pr-11 text-sm text-foreground placeholder:text-muted focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Effacer la recherche"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
          >
            <IconX className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Filtres par catégorie */}
      <div className="mt-4 flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === item
                ? "bg-[#1D4ED8] text-white"
                : "border border-line bg-background text-muted hover:border-electric hover:text-electric"
            }`}
          >
            {item}
            {item === "Tous" ? ` (${aiTools.length})` : ` (${aiTools.filter((tool) => tool.category === item).length})`}
          </button>
        ))}
      </div>

      {/* Résultats */}
      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <article
              key={tool.name}
              className="flex flex-col rounded-2xl border border-line bg-background p-5 transition-colors hover:border-electric"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-foreground">{tool.name}</h3>
                <span className="rounded-full bg-electric-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-electric">
                  {tool.category}
                </span>
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{tool.description}</p>
              <p className="mt-3 text-[11px] font-semibold text-muted">{tool.pricing}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tool.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-surface-alt px-2 py-0.5 text-[10px] font-medium text-muted">
                    {tag}
                  </span>
                ))}
              </div>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-fit items-center gap-1 text-xs font-semibold text-electric transition-colors hover:text-electric-hover"
              >
                Visiter le site officiel
              </a>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-8 rounded-2xl border border-line bg-background px-5 py-8 text-center text-sm text-muted">
          Aucun outil ne correspond à « {query} ». Essayez un autre mot-clé ou réinitialisez le filtre.
        </p>
      )}

      <p className="mt-5 text-xs text-muted">
        {filtered.length} outil{filtered.length > 1 ? "s" : ""} affiché{filtered.length > 1 ? "s" : ""} sur{" "}
        {aiTools.length} — une sélection curatée parmi les 400+ référencées par Webgiverse. Prix indicatifs constatés
        fin 2025, à vérifier sur le site de l&apos;éditeur.
      </p>
    </div>
  );
}
