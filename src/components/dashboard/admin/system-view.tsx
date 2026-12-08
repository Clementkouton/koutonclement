"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  IconApi,
  IconCreditCard,
  IconDatabase,
  IconHammer,
  IconUserPlus,
} from "@tabler/icons-react";
import { setSystemConfig } from "@/app/dashboard/admin-actions";
import type { PlatformConfig, ServiceHealth } from "@/lib/system";
import type { ActivityActor } from "@prisma/client";
import { cn, formatDateTime } from "@/lib/utils";

export interface SystemData {
  config: Pick<
    PlatformConfig,
    "maintenanceMode" | "maintenanceMessage" | "allowRegistrations" | "groqChatEnabled" | "saspaySoftpayEnabled" | "saspayCardEnabled"
  >;
  health: ServiceHealth[];
  logs: {
    id: string;
    type: string;
    actor: ActivityActor;
    message: string;
    actorName: string | null;
    createdAt: string;
  }[];
  webhooks: {
    id: string;
    provider: string;
    eventType: string;
    reference: string | null;
    processed: boolean;
    createdAt: string;
  }[];
}

const STATUS_DOT: Record<ServiceHealth["status"], string> = {
  up: "bg-green-400",
  down: "bg-red-400",
  unconfigured: "bg-zinc-400",
};

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none";

/** Interrupteur ON/OFF du design system dashboard. */
function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      disabled={disabled}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-flame" : "bg-[var(--db-surface-2)]",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-[22px]" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

/**
 * Pilotage technique : maintenance globale, modules de la plateforme,
 * santé des services et logs filtrables. Écriture réservée aux rôles
 * avec system_write (DEVELOPER = lecture seule).
 */
export function SystemView({ data, canWrite }: { data: SystemData; canWrite: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draftMessage, setDraftMessage] = useState(data.config.maintenanceMessage ?? "");
  const [logType, setLogType] = useState("");
  const [webhookFilter, setWebhookFilter] = useState("");

  const save = (patch: Parameters<typeof setSystemConfig>[0], successMessage: string) => {
    startTransition(async () => {
      try {
        await setSystemConfig(patch);
        toast.success(successMessage, { description: "Appliqué immédiatement sur toute la plateforme." });
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const filteredLogs = useMemo(
    () => (logType ? data.logs.filter((log) => log.type.startsWith(logType)) : data.logs),
    [data.logs, logType]
  );
  const logTypes = useMemo(() => {
    const types = new Set<string>();
    for (const log of data.logs) types.add(log.type.split(".")[0]);
    return [...types].sort();
  }, [data.logs]);
  const filteredWebhooks = useMemo(
    () =>
      webhookFilter
        ? data.webhooks.filter((w) => w.eventType.includes(webhookFilter) || (w.reference ?? "").includes(webhookFilter))
        : data.webhooks,
    [data.webhooks, webhookFilter]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-[var(--db-text)]">
          <IconHammer size={19} stroke={1.8} className="text-flame" />
          Système, Maintenance &amp; Logs
        </h2>
        <p className="mt-1 text-sm text-[var(--db-muted)]">
          Configuration appliquée en temps réel sur la vitrine, les inscriptions, l&apos;assistant IA et SasPay.
          {!canWrite && " (lecture seule — Développeur)"}
        </p>
      </div>

      {/* Mode maintenance */}
      <div
        className={cn(
          "ds-shadow rounded-2xl border bg-[var(--db-surface)] p-6",
          data.config.maintenanceMode ? "border-amber-500/50" : "border-[var(--db-border)]"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className={cn("font-display font-semibold", data.config.maintenanceMode ? "text-amber-400" : "text-[var(--db-text)]")}>
              Mode Maintenance Global
            </h3>
            <p className="mt-1 text-sm text-[var(--db-muted)]">
              Les visiteurs non connectés voient un écran de maintenance Clément Labs élégant ; l&apos;équipe
              connectée continue d&apos;accéder normalement à la plateforme pour tester.
            </p>
          </div>
          <Toggle
            checked={data.config.maintenanceMode}
            disabled={!canWrite || pending}
            onChange={() => save({ maintenanceMode: !data.config.maintenanceMode }, data.config.maintenanceMode ? "Maintenance désactivée" : "Maintenance activée")}
          />
        </div>
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Message affiché aux visiteurs</label>
          <textarea
            value={draftMessage}
            onChange={(e) => setDraftMessage(e.target.value)}
            disabled={!canWrite}
            rows={2}
            placeholder="Ex. : Nous effectuons une amélioration — retour dans quelques minutes."
            className={cn(inputClass, "resize-none")}
          />
          {canWrite && (
            <button
              onClick={() => save({ maintenanceMessage: draftMessage }, "Message de maintenance enregistré")}
              disabled={pending || draftMessage === (data.config.maintenanceMessage ?? "")}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-[var(--db-border)] bg-[var(--db-surface-2)] px-4 py-2 text-xs font-semibold text-[var(--db-text)] transition-colors hover:text-flame disabled:opacity-40"
            >
              Enregistrer le message
            </button>
          )}
        </div>
      </div>

      {/* Modules de la plateforme */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
        <h3 className="font-display font-semibold text-[var(--db-text)]">Contrôles des Modules de la Plateforme</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            {
              key: "allowRegistrations" as const,
              label: "Inscriptions publiques (/register)",
              detail: "Création de comptes clients depuis la vitrine",
              value: data.config.allowRegistrations,
            },
            {
              key: "groqChatEnabled" as const,
              label: "Assistant IA Groq sur la vitrine",
              detail: "Widget conversationnel alimenté par Groq",
              value: data.config.groqChatEnabled,
            },
            {
              key: "saspaySoftpayEnabled" as const,
              label: "Paiements Mobile Money SasPay (Softpay)",
              detail: "MTN, Moov, Celtiis — push USSD & redirection",
              value: data.config.saspaySoftpayEnabled,
            },
            {
              key: "saspayCardEnabled" as const,
              label: "Paiements Carte / Crypto SasPay",
              detail: "Checkout hébergé multi-moyens",
              value: data.config.saspayCardEnabled,
            },
          ].map((module) => (
            <div key={module.key} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] p-4">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--db-text)]">
                  {module.key === "groqChatEnabled" ? (
                    <IconApi size={14} stroke={1.8} className="text-flame" />
                  ) : module.key === "allowRegistrations" ? (
                    <IconUserPlus size={14} stroke={1.8} className="text-flame" />
                  ) : (
                    <IconCreditCard size={14} stroke={1.8} className="text-flame" />
                  )}
                  {module.label}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--db-muted)]">{module.detail}</p>
              </div>
              <Toggle
                checked={module.value}
                disabled={!canWrite || pending}
                onChange={() => save({ [module.key]: !module.value }, `${module.label} : ${module.value ? "désactivé" : "activé"}`)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Santé des services */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
        <h3 className="flex items-center gap-2 font-display font-semibold text-[var(--db-text)]">
          <IconDatabase size={17} stroke={1.8} className="text-flame" />
          Monitoring &amp; Santé des Services
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {data.health.map((service) => (
            <div key={service.key} className="rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] p-4">
              <div className="flex items-center gap-2">
                <span className={cn("h-2.5 w-2.5 rounded-full", STATUS_DOT[service.status])} />
                <p className="text-sm font-semibold text-[var(--db-text)]">{service.name}</p>
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[var(--db-text)]">
                {service.status === "up" ? "Opérationnel" : service.status === "down" ? "Indisponible" : "Non configuré"}
                {service.latencyMs != null && (
                  <span className="ml-1.5 font-mono text-xs font-medium text-[var(--db-muted)]">{service.latencyMs} ms</span>
                )}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--db-muted)]">{service.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Logs système & webhooks */}
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-semibold text-[var(--db-text)]">Logs Système &amp; Sécurité</h3>
            <select value={logType} onChange={(e) => setLogType(e.target.value)} className={cn(inputClass, "w-44 py-1.5 text-xs")}>
              <option value="">Tous les types</option>
              {logTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto">
            {filteredLogs.map((log) => (
              <div key={log.id} className="rounded-xl bg-[var(--db-bg)] px-3.5 py-2.5">
                <p className="flex items-start justify-between gap-2 text-xs text-[var(--db-text)]">
                  <span>
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        log.type.includes("failed") ? "text-red-400" : log.type.startsWith("auth") ? "text-amber-400" : "text-flame"
                      )}
                    >
                      {log.type}
                    </span>
                    {" — "}
                    {log.message}
                  </span>
                </p>
                <p className="mt-1 text-[10px] text-[var(--db-muted)]">
                  {log.actor}
                  {log.actorName ? ` · ${log.actorName}` : ""} · {formatDateTime(log.createdAt)}
                </p>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <p className="py-6 text-center text-xs text-[var(--db-muted)]">Aucun log pour ce filtre.</p>
            )}
          </div>
        </div>

        <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-semibold text-[var(--db-text)]">Webhooks SasPay reçus</h3>
            <input
              value={webhookFilter}
              onChange={(e) => setWebhookFilter(e.target.value)}
              placeholder="Filtrer : type ou référence…"
              className={cn(inputClass, "w-52 py-1.5 text-xs")}
            />
          </div>
          <div className="mt-4 max-h-[380px] space-y-2 overflow-y-auto">
            {filteredWebhooks.map((event) => (
              <div key={event.id} className="rounded-xl bg-[var(--db-bg)] px-3.5 py-2.5">
                <p className="flex items-center justify-between gap-2 text-xs text-[var(--db-text)]">
                  <span className="font-mono text-[11px] text-flame">{event.eventType}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      event.processed ? "bg-green-500/12 text-green-400" : "bg-amber-500/12 text-amber-400"
                    )}
                  >
                    {event.processed ? "Traité" : "En attente"}
                  </span>
                </p>
                <p className="mt-1 font-mono text-[10px] text-[var(--db-muted)]">
                  {event.reference ?? "sans référence"} · {formatDateTime(event.createdAt)}
                </p>
              </div>
            ))}
            {filteredWebhooks.length === 0 && (
              <p className="py-6 text-center text-xs text-[var(--db-muted)]">Aucun webhook reçu pour le moment.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
