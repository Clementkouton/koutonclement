"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { IconBolt, IconBuildingStore, IconMail, IconUsers } from "@tabler/icons-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { adminUpdateCredits, updateProjectProgress } from "@/app/dashboard/actions";
import { PLAN_LABELS, cn, formatShortDate } from "@/lib/utils";

export interface AdminClientData {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  planType: string | null;
  planStatus: string | null;
  creditsTotal: number;
  creditsUsed: number;
  invoicesCount: number;
  workflowsCount: number;
  createdAt: string;
  projects: {
    id: string;
    name: string;
    description: string | null;
    progress: number;
    status: string;
    updatedAt: string;
  }[];
}

/**
 * Gestion des comptes clients : plans, crédits IA (ajustement), projets avec
 * avancement pilotable et compteurs d'activité. SUPPORT : lecture seule.
 */
export function ClientsView({ data, canWrite }: { data: AdminClientData[]; canWrite: boolean }) {
  const [, startTransition] = useTransition();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [creditInputs, setCreditInputs] = useState<Record<string, string>>({});

  const adjustCredits = (client: AdminClientData) => {
    const value = Number(creditInputs[client.id]);
    if (!Number.isFinite(value) || value <= 0) {
      toast.error("Saisissez un nombre de crédits valide");
      return;
    }
    startTransition(async () => {
      try {
        await adminUpdateCredits({ userId: client.id, creditsTotal: value });
        toast.success(`Forfait de crédits de ${client.name} ajusté à ${value.toLocaleString("fr-FR")}`);
        setCreditInputs((prev) => ({ ...prev, [client.id]: "" }));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const updateProgress = (projectId: string, progress: number) => {
    startTransition(async () => {
      try {
        await updateProjectProgress({ projectId, progress });
        toast.success("Avancement mis à jour — visible dans l'espace client");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">Clients & Projets</h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            {data.length} compte{data.length > 1 ? "s" : ""} client{data.length > 1 ? "s" : ""} — crédits IA, avancement
            des projets et livrables associés.
            {!canWrite && " (consultation — Support Client)"}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-4 py-2 text-xs font-medium text-[var(--db-muted)]">
          <IconUsers size={14} stroke={1.8} className="text-flame" />
          Lecture des fiches + écriture selon votre rôle
        </span>
      </div>

      {data.length === 0 && (
        <p className="rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] px-6 py-10 text-center text-sm text-[var(--db-muted)]">
          Aucun compte client pour le moment.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {data.map((client, index) => {
          const isOpen = expanded[client.id] ?? false;
          return (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.03, 0.3) }}
              className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--db-text)]">{client.name}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--db-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <IconMail size={12} stroke={1.8} />
                      {client.email}
                    </span>
                    {client.company && (
                      <span className="inline-flex items-center gap-1">
                        <IconBuildingStore size={12} stroke={1.8} />
                        {client.company}
                      </span>
                    )}
                  </p>
                </div>
                {client.planStatus && (
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
                      client.planStatus === "active"
                        ? "bg-green-500/12 text-green-400"
                        : client.planStatus === "pending_payment"
                          ? "bg-amber-500/12 text-amber-400"
                          : "bg-zinc-500/12 text-zinc-400"
                    )}
                  >
                    {client.planStatus === "active" ? "Actif" : client.planStatus === "pending_payment" ? "Paiement en attente" : client.planStatus}
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">
                    {client.planType ? (PLAN_LABELS[client.planType] ?? client.planType).split(" ").slice(0, 2).join(" ") : "—"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Plan</p>
                </div>
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">
                    {(client.creditsTotal - client.creditsUsed).toLocaleString("fr-FR")}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Crédits restants</p>
                </div>
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">{client.invoicesCount}</p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Factures</p>
                </div>
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">{client.workflowsCount}</p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Workflows</p>
                </div>
              </div>

              {/* Ajustement des crédits IA */}
              {canWrite && (
                <div className="mt-4 flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={creditInputs[client.id] ?? ""}
                    onChange={(e) => setCreditInputs((prev) => ({ ...prev, [client.id]: e.target.value }))}
                    placeholder="Nouveau total de crédits IA"
                    className="flex-1 rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none"
                  />
                  <button
                    onClick={() => adjustCredits(client)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--db-surface-2)] px-3.5 py-2.5 text-xs font-semibold text-[var(--db-text)] transition-colors hover:text-flame"
                  >
                    <IconBolt size={13} stroke={2} />
                    Ajuster
                  </button>
                </div>
              )}

              {/* Projets du client */}
              {client.projects.length > 0 && (
                <div className="mt-4 border-t border-[var(--db-border)] pt-3">
                  <button
                    onClick={() => setExpanded((prev) => ({ ...prev, [client.id]: !isOpen }))}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-flame hover:underline"
                  >
                    {isOpen ? "Masquer" : "Afficher"} les {client.projects.length} projet{client.projects.length > 1 ? "s" : ""}
                  </button>
                  {isOpen && (
                    <div className="mt-3 space-y-3">
                      {client.projects.map((project) => (
                        <div key={project.id} className="rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-medium text-[var(--db-text)]">{project.name}</p>
                            <StatusBadge status={project.status} />
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--db-muted)]">
                            MAJ {formatShortDate(project.updatedAt)}
                          </p>
                          {canWrite ? (
                            <div className="mt-3 flex items-center gap-4">
                              <input
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                defaultValue={project.progress}
                                onChange={(e) => updateProgress(project.id, Number(e.target.value))}
                                className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--db-bg)] accent-[#f97316]"
                              />
                              <span className="w-12 text-right font-display text-sm font-bold text-flame">
                                {project.progress} %
                              </span>
                            </div>
                          ) : (
                            <p className="mt-2 text-xs text-[var(--db-muted)]">Avancement : {project.progress} %</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
