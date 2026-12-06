"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { IconFilter, IconX } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "SUCCESS", label: "Succès" },
  { value: "FAILED", label: "Échecs" },
  { value: "RUNNING", label: "En cours" },
];

const PERIOD_OPTIONS = [
  { value: "", label: "Tout l'historique" },
  { value: "1", label: "Aujourd'hui" },
  { value: "7", label: "7 derniers jours" },
  { value: "14", label: "14 derniers jours" },
  { value: "30", label: "30 derniers jours" },
];

export function ActivityFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") ?? "";
  const days = searchParams.get("days") ?? "";

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const hasFilters = Boolean(status || days);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--db-muted)]">
        <IconFilter size={14} stroke={1.8} />
        Filtres
      </span>

      <select
        value={status}
        onChange={(e) => update("status", e.target.value)}
        className="rounded-xl border border-[var(--db-border)] bg-[var(--db-surface)] px-3.5 py-2 text-sm text-[var(--db-text)] focus:border-flame/60 focus:outline-none"
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <select
        value={days}
        onChange={(e) => update("days", e.target.value)}
        className="rounded-xl border border-[var(--db-border)] bg-[var(--db-surface)] px-3.5 py-2 text-sm text-[var(--db-text)] focus:border-flame/60 focus:outline-none"
      >
        {PERIOD_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={() => router.push(pathname)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border border-[var(--db-border)] px-3.5 py-2 text-sm text-[var(--db-muted)] transition-colors hover:text-red-400 hover:border-red-400/40"
          )}
        >
          <IconX size={14} stroke={2} />
          Réinitialiser
        </button>
      )}
    </div>
  );
}
