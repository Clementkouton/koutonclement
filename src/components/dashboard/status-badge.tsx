import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  // Workflows
  ACTIVE: "bg-green-500/12 text-green-400 border-green-500/30",
  PAUSED: "bg-amber-500/12 text-amber-400 border-amber-500/30",
  MAINTENANCE: "bg-sky-500/12 text-sky-400 border-sky-500/30",
  // Factures
  PAID: "bg-green-500/12 text-green-400 border-green-500/30",
  PENDING: "bg-amber-500/12 text-amber-400 border-amber-500/30",
  // Activités IA
  SUCCESS: "bg-green-500/12 text-green-400 border-green-500/30",
  FAILED: "bg-red-500/12 text-red-400 border-red-500/30",
  RUNNING: "bg-sky-500/12 text-sky-400 border-sky-500/30",
  // Projets client
  IN_PROGRESS: "bg-sky-500/12 text-sky-400 border-sky-500/30",
  DONE: "bg-green-500/12 text-green-400 border-green-500/30",
  ON_HOLD: "bg-amber-500/12 text-amber-400 border-amber-500/30",
};

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Actif",
  PAUSED: "En pause",
  MAINTENANCE: "Maintenance",
  PAID: "Payée",
  PENDING: "En attente",
  SUCCESS: "Succès",
  FAILED: "Échec",
  RUNNING: "En cours",
  IN_PROGRESS: "En cours",
  DONE: "Terminé",
  ON_HOLD: "En attente",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
        STATUS_STYLES[status] ?? "bg-zinc-500/12 text-zinc-400 border-zinc-500/30",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export const statusLabel = (status: string) => STATUS_LABELS[status] ?? status;
