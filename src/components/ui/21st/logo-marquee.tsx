import { cn } from "@/lib/utils";

/**
 * LogoMarquee — pattern « Logo Cloud 2 » 21st.dev : ruban infini fluide
 * des technologies maîtrisées, fondu sur les bords via mask-image (aucun
 * dégradé coloré — le masque ne fait que fondre l'opacité du ruban).
 * Animation CSS pure (.animate-marquee, définie dans globals.css) —
 * composant rendu côté serveur, zéro JS.
 */
export function LogoMarquee({ items, className }: { items: string[]; className?: string }) {
  const doubled = [...items, ...items];
  return (
    <div
      className={cn("overflow-hidden py-5", className)}
      style={{
        maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
      }}
      aria-hidden
    >
      <div className="flex w-max animate-marquee gap-10 px-5">
        {doubled.map((tech, i) => (
          <span
            key={`${tech}-${i}`}
            className="flex items-center gap-2.5 whitespace-nowrap font-display text-sm font-medium text-mist"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-flame" />
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}
