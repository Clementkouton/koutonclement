"use client";

import { Fragment, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  IconApi,
  IconChevronDown,
  IconCreditCard,
  IconDatabase,
  IconHammer,
  IconRefresh,
  IconSearch,
  IconUserPlus,
} from "@tabler/icons-react";
import { setSystemConfig } from "@/app/dashboard/admin-actions";
import type { PlatformConfig, ServiceHealth } from "@/lib/system";
import { cn, formatDateTime } from "@/lib/utils";

// ============================================================
// Système, Maintenance & Logs — pilotage technique + journal
// d'audit opérationnel (AuditLog) : filtres par sévérité
// (INFO / WARNING / ERROR) et catégorie, recherche instantanée,
// pagination, détail JSON dépliable et actualisation manuelle.
// Écriture réservée aux rôles avec system_write (DEVELOPER = lecture seule).
// ============================================================

export interface SystemData {
  config: Pick<
    PlatformConfig,
    "maintenanceMode" | "maintenanceMessage" | "allowRegistrations" | "groqChatEnabled" | "saspaySoftpayEnabled" | "saspayCardEnabled"
  >;
  health: ServiceHealth[];
  logs: {
    id: string;
    type: string;
    actor: string;
    severity: string;
    category: string;
    message: string;
    actorName: string | null;
    meta: unknown;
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

const SEVERITY_BADGES: Record<string, string> = {
  INFO: "bg-sky-500/12 text-sky-400",
  WARNING: "bg-amber-500/15 text-amber-400",
  ERROR: "bg-red-500/12 text-red-400",
};

const SEVERITIES = ["INFO", "WARNING", "ERROR"] as const;
const LOG_PAGE_SIZE = 15;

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

export function SystemView({ data, canWrite }: { data: SystemData; canWrite: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draftMessage, setDraftMessage] = useState(data.config.maintenanceMessage ?? "");

  // Journal d'audit : filtres, recherche instantanée, pagination, détail JSON.
  const [severity, setSeverity] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  // Recherche instantanée : réinitialise la pagination à chaque filtre.
  useEffect(() => {
    setPage(1);
  }, [severity, category, search]);

  const save = (patch: Parameters<typeof setSystemConfig>[0], successMessage: string) => {
    startTransition(async () => {
      const res = await setSystemConfig(patch);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(successMessage, { description: "Appliqué immédiatement sur toute la plateforme." });
      router.refresh();
    });
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const log of data.logs) set.add(log.category);
    return [...set].sort();
  }, [data.logs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.logs.filter((log) => {
      if (severity && log.severity !== severity) return false;
      if (category && log.category !== category) return false;
      if (!q) return true;
      return (
        log.message.toLowerCase().includes(q) ||
        log.type.toLowerCase().includes(q) ||
        (log.actorName ?? "").toLowerCase().includes(q)
      );
    });
  }, [data.logs, severity, category, search]);

  const pageCount = Math.max(1, Math.ceil(filteredLogs.length / LOG_PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visibleLogs = useMemo(
    () => filteredLogs.slice((safePage - 1) * LOG_PAGE_SIZE, safePage * LOG_PAGE_SIZE),
    [filteredLogs, safePage]
  );

  const severityCounts = useMemo(() => {
    const counts: Record<string, number> = { INFO: 0, WARNING: 0, ERROR: 0 };
    for (const log of data.logs) {
      counts[log.severity] = (counts[log.severity] ?? 0) + 1;
    }
    return counts;
  }, [data.logs]);

  const filteredWebhooks = useMemo(() => data.webhooks, [data.webhooks]);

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
            autoComplete="off"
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

      {/* ---------- Logs système opérationnels (AuditLog) ---------- */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--db-border)] px-6 py-4">
          <div>
            <h3 className="font-display font-semibold text-[var(--db-text)]">Logs Système &amp; Sécurité (AuditLog)</h3>
            <p className="mt-0.5 text-xs text-[var(--db-muted)]">
              Connexions, conversions devis → facture, factures, relances, messages, rôles équipe, maintenance et
              webhooks SasPay — {data.logs.length} derniers événements.
            </p>
          </div>
          <button
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-4 py-2 text-xs font-semibold text-[var(--db-muted)] transition-colors hover:text-flame"
          >
            <IconRefresh size={13} stroke={1.8} />
            Actualiser les logs
          </button>
        </div>

        {/* Filtres : sévérité + catégorie + recherche instantanée */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--db-border)] px-6 py-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSeverity("")}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors",
                severity === "" ? "bg-flame text-night" : "bg-[var(--db-surface-2)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
              )}
            >
              Tous ({data.logs.length})
            </button>
            {SEVERITIES.map((s) => (
              <button
                key={s}
                onClick={() => setSeverity(severity === s ? "" : s)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors",
                  severity === s ? SEVERITY_BADGES[s] : "bg-[var(--db-surface-2)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
                )}
              >
                {s} ({severityCounts[s] ?? 0})
              </button>
            ))}
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={cn(inputClass, "w-44 py-1.5 text-xs")}
            aria-label="Filtrer par catégorie"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="relative min-w-[200px] flex-1">
            <IconSearch size={14} stroke={1.8} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--db-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Recherche instantanée : message, type, acteur…"
              autoComplete="off"
              className={cn(inputClass, "py-1.5 pl-9 text-xs")}
            />
          </div>
        </div>

        {/* Table des logs */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                <th className="px-6 py-3 font-medium">Sévérité</th>
                <th className="px-4 py-3 font-medium">Catégorie / Type</th>
                <th className="px-4 py-3 font-medium">Événement</th>
                <th className="px-4 py-3 font-medium">Acteur</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium text-right">Détail</th>
              </tr>
            </thead>
            <tbody>
              {visibleLogs.map((log) => {
                const expanded = expandedLog === log.id;
                const hasMeta = log.meta != null && (Array.isArray(log.meta) ? log.meta.length > 0 : Object.keys(log.meta as object).length > 0);
                return (
                  <Fragment key={log.id}>
                    <tr
                      onClick={() => setExpandedLog(expanded ? null : log.id)}
                      className={cn(
                        "cursor-pointer border-b border-[var(--db-border)]/60 transition-colors hover:bg-[var(--db-surface-2)]",
                        expanded && "bg-[var(--db-surface-2)]"
                      )}
                    >
                      <td className="px-6 py-3">
                        <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold", SEVERITY_BADGES[log.severity] ?? "bg-[var(--db-surface-2)] text-[var(--db-muted)]")}>
                          {log.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--db-muted)]">{log.category}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-flame">{log.type}</p>
                      </td>
                      <td className="max-w-[420px] px-4 py-3 text-[var(--db-text)]">{log.message}</td>
                      <td className="px-4 py-3 text-xs text-[var(--db-muted)]">
                        {log.actor}
                        {log.actorName ? ` · ${log.actorName}` : ""}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--db-muted)]">{formatDateTime(log.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--db-muted)]", hasMeta && "text-flame")}>
                          {hasMeta ? "JSON" : "—"}
                          <IconChevronDown size={12} stroke={2} className={cn("transition-transform", expanded && "rotate-180")} />
                        </span>
                      </td>
                    </tr>
                    {expanded && (
                      <tr key={`${log.id}-detail`} className="border-b border-[var(--db-border)]/60 bg-[var(--db-bg)]">
                        <td colSpan={6} className="px-6 py-3">
                          {hasMeta ? (
                            <pre className="max-h-56 overflow-auto rounded-xl bg-[var(--db-surface)] p-3.5 font-mono text-[11px] leading-relaxed text-[var(--db-text)]">
                              {JSON.stringify(log.meta, null, 2)}
                            </pre>
                          ) : (
                            <p className="text-xs text-[var(--db-muted)]">Aucune métadonnée JSON pour cet événement.</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          {visibleLogs.length === 0 && (
            <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">
              Aucun log pour ces filtres — ajustez la sévérité, la catégorie ou la recherche.
            </p>
          )}
        </div>

        {/* Pagination */}
        {filteredLogs.length > LOG_PAGE_SIZE && (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--db-border)] px-6 py-3">
            <p className="text-xs text-[var(--db-muted)]">
              {filteredLogs.length} événement(s) — page {safePage} / {pageCount}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="rounded-lg border border-[var(--db-border)] px-3 py-1.5 text-xs font-semibold text-[var(--db-muted)] transition-colors hover:text-flame disabled:opacity-40"
              >
                Précédent
              </button>
              {Array.from({ length: pageCount }).slice(0, 8).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={cn(
                    "h-7 w-7 rounded-lg text-xs font-semibold transition-colors",
                    safePage === i + 1 ? "bg-flame text-night" : "text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]"
                  )}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                disabled={safePage >= pageCount}
                className="rounded-lg border border-[var(--db-border)] px-3 py-1.5 text-xs font-semibold text-[var(--db-muted)] transition-colors hover:text-flame disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Webhooks SasPay */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display font-semibold text-[var(--db-text)]">Webhooks SasPay reçus</h3>
          <span className="text-xs text-[var(--db-muted)]">{filteredWebhooks.length} dernier(s) événement(s)</span>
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
  );
}
