import Link from "next/link";
import { IconArrowUpRight, IconExternalLink } from "@tabler/icons-react";
import type { ProjectCase } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * Carte projet — le clic sur la carte ouvre l'étude de cas (lien étendu),
 * tandis que le bouton orange « Visiter la plateforme » redirige exclusivement
 * vers la plateforme déployée en production (nouvel onglet). Aucun dépôt
 * GitHub n'est exposé sur les cartes projets.
 */
export function ProjectCard({
  project,
  large = false,
  className,
}: {
  project: ProjectCase;
  large?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glow-card group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-panel",
        className
      )}
    >
      {/* Lien étendu vers l'étude de cas (sous le contenu) */}
      <Link
        href={`/projects/${project.slug}`}
        className="absolute inset-0 z-0"
        aria-label={`${project.title} — lire l'étude de cas`}
      />

      {/* Capture réelle de la plateforme en production */}
      {project.imageUrl && (
        <div className="pointer-events-none relative aspect-[16/10] overflow-hidden border-b border-line">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.imageUrl}
            alt={`Interface de ${project.title} en production`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      )}

      <div className="pointer-events-none relative z-10 p-6 sm:p-7">
        {/* Badges année / catégorie / statut produit */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-flame/30 bg-flame/10 px-3 py-1 text-xs font-semibold text-flame">
            {project.year}
          </span>
          <span className="rounded-full border border-line bg-night px-3 py-1 text-xs text-mist">
            {project.category}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-night px-3 py-1 text-xs text-mist">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
            {project.status}
          </span>
        </div>

        <h3
          className={cn(
            "mt-4 font-display font-bold tracking-tight text-paper transition-colors group-hover:text-flame",
            large ? "text-2xl sm:text-3xl" : "text-xl"
          )}
        >
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm font-medium text-honey/90">{project.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          {large ? project.summary : `${project.summary.slice(0, 130)}…`}
        </p>

        {/* Stack */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.slice(0, large ? 5 : 3).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-night border border-line px-2 py-0.5 text-[11px] text-mist"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Actions — le visuel est la capture réelle en couverture */}
      <div className="pointer-events-none mt-auto border-t border-line bg-night/60 px-6 py-5 sm:px-7">
        <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2">
          {/* CTA principal — plateforme en production uniquement */}
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-flame px-5 py-2.5 text-sm font-semibold text-night shadow-sm shadow-flame/25 transition-transform hover:scale-[1.03]"
          >
            {project.liveLabel ?? "Visiter la plateforme"}
            <IconExternalLink size={15} stroke={2} />
          </a>
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-flame transition-colors hover:text-honey"
          >
            Lire l&apos;étude de cas
            <IconArrowUpRight
              size={16}
              stroke={2}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
