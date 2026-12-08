"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { IconFileInvoice, IconRefresh, IconTool } from "@tabler/icons-react";
import { setSystemConfig } from "@/app/dashboard/admin-actions";

/**
 * Actions rapides du Centre de Commandement : créer un devis/facture SasPay,
 * activer/désactiver le mode maintenance, relancer les diagnostics santé.
 */
export function AdminOverviewActions({
  maintenanceMode,
  canFinance,
  canSystemWrite,
}: {
  maintenanceMode: boolean;
  canFinance: boolean;
  canSystemWrite: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [toggling, setToggling] = useState(false);

  const toggleMaintenance = () => {
    setToggling(true);
    startTransition(async () => {
      try {
        await setSystemConfig({ maintenanceMode: !maintenanceMode });
        toast.success(
          maintenanceMode ? "Mode maintenance désactivé" : "Mode maintenance activé",
          {
            description: maintenanceMode
              ? "La vitrine est à nouveau accessible aux visiteurs."
              : "Les visiteurs voient désormais l'écran de maintenance — l'équipe connectée continue de naviguer.",
          }
        );
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      } finally {
        setToggling(false);
      }
    });
  };

  const refreshDiagnostics = () => {
    startTransition(async () => {
      router.refresh();
      toast.success("Diagnostics relancés");
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {canFinance && (
        <Link
          href="/dashboard/admin/billing"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.03]"
        >
          <IconFileInvoice size={15} stroke={2} />
          + Créer un devis / facture SasPay
        </Link>
      )}
      {canSystemWrite && (
        <button
          onClick={toggleMaintenance}
          disabled={pending || toggling}
          className={
            maintenanceMode
              ? "inline-flex items-center gap-2 rounded-full border border-amber-500/50 bg-amber-500/15 px-5 py-2.5 text-sm font-semibold text-amber-400 transition-colors hover:bg-amber-500/25 disabled:opacity-60"
              : "inline-flex items-center gap-2 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--db-text)] transition-colors hover:border-flame/50 hover:text-flame disabled:opacity-60"
          }
        >
          <IconTool size={15} stroke={1.8} />
          {maintenanceMode ? "Désactiver le mode maintenance" : "Mode Maintenance"}
        </button>
      )}
      <button
        onClick={refreshDiagnostics}
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-4 py-2.5 text-sm font-medium text-[var(--db-muted)] transition-colors hover:text-flame disabled:opacity-60"
        aria-label="Relancer les diagnostics"
      >
        <IconRefresh size={15} stroke={1.8} />
        Actualiser
      </button>
    </div>
  );
}
