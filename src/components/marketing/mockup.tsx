import { cn } from "@/lib/utils";

/**
 * Mockup stylisé d'interface (cadre navigateur) — remplace les captures d'écran
 * absentes par une représentation visuelle CSS cohérente avec la marque.
 */
export function MockupFrame({
  title,
  rows,
  accent,
  className,
}: {
  title: string;
  rows: { label: string; value: string; tone: "ok" | "warn" | "info" }[];
  accent: string;
  className?: string;
}) {
  const toneColor: Record<"ok" | "warn" | "info", string> = {
    ok: "text-green-400",
    warn: "text-amber-400",
    info: "text-sky-400",
  };
  const toneDot: Record<"ok" | "warn" | "info", string> = {
    ok: "bg-green-400",
    warn: "bg-amber-400",
    info: "bg-sky-400",
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-night shadow-2xl shadow-black/50",
        className
      )}
    >
      {/* Barre de navigateur */}
      <div className="flex items-center gap-2 border-b border-line bg-panel px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
        <span className="ml-3 flex-1 truncate rounded-md bg-night px-3 py-1 text-xs text-mist">
          {title}
        </span>
      </div>
      {/* Contenu */}
      <div className="relative p-5">
        <div
          className="absolute inset-x-0 top-0 h-24 opacity-20"
          style={{ background: `radial-gradient(400px 120px at 30% 0%, ${accent}, transparent)` }}
        />
        <div className="relative space-y-3">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded-xl border border-line bg-panel px-4 py-3 transition-transform hover:translate-x-1"
            >
              <span className="flex items-center gap-2.5 text-sm text-paper">
                <span className={cn("h-2 w-2 rounded-full", toneDot[row.tone])} />
                {row.label}
              </span>
              <span className={cn("text-xs font-semibold", toneColor[row.tone])}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
