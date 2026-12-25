import { IconLayoutGrid } from "@tabler/icons-react";

/**
 * ProjectMockup — repli statique affiché uniquement si la capture réelle du
 * projet (public/projects/*.jpg) ne se charge pas (onError de ProjectImage).
 * Fenêtre navigateur stylisée aux couleurs de la charte (dark & light), sans
 * dégradé. Ce composant n'est jamais rendu quand l'image est disponible.
 */
export function ProjectMockup({ title }: { title: string }) {
  return (
    <div className="flex aspect-[16/10] w-full flex-col bg-night">
      {/* Barre de navigateur */}
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
        <span className="ml-3 truncate rounded-md bg-panel px-2.5 py-0.5 text-[10px] text-mist">
          {title}
        </span>
      </div>
      {/* Contenu fictif */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-flame/30 bg-flame/10 text-flame">
          <IconLayoutGrid size={22} stroke={1.7} />
        </span>
        <p className="px-6 font-display text-sm font-semibold text-paper">{title}</p>
        <p className="text-xs text-mist">Aperçu indisponible — capture en cours de mise à jour</p>
      </div>
    </div>
  );
}
