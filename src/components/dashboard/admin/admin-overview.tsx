import Link from "next/link";
import {
  IconArrowRight,
  IconCoin,
  IconCreditCard,
  IconFileInvoice,
  IconGauge,
  IconMessages,
  IconPackages,
  IconServerCog,
  IconUsers,
  IconUsersGroup,
} from "@tabler/icons-react";
import type { User } from "@prisma/client";
import { db } from "@/lib/db";
import { can, ROLE_BADGE_CLASSES, ROLE_LABELS, type Role } from "@/lib/rbac";
import { getSystemConfig, getSystemHealth, type ServiceStatus } from "@/lib/system";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { formatMoney } from "@/lib/utils";
import { AdminOverviewActions } from "@/components/dashboard/admin/admin-overview-actions";

const STATUS_DOT: Record<ServiceStatus, string> = {
  up: "bg-green-400",
  down: "bg-red-400",
  unconfigured: "bg-zinc-400",
};

const STATUS_LABEL: Record<ServiceStatus, string> = {
  up: "Opérationnel",
  down: "Indisponible",
  unconfigured: "Non configuré",
};

const QUICK_LINKS: { href: string; label: string; description: string; icon: typeof IconUsers; capability: Parameters<typeof can>[1] }[] = [
  { href: "/dashboard/admin/clients", label: "Clients & Projets", description: "Comptes, crédits IA, avancement", icon: IconUsers, capability: "clients" },
  { href: "/dashboard/admin/billing", label: "Devis & Facturation", description: "Conversion, liens SasPay, relances", icon: IconCreditCard, capability: "finance" },
  { href: "/dashboard/admin/deliveries", label: "Livraisons", description: "Pipeline et livrables", icon: IconPackages, capability: "deliveries" },
  { href: "/dashboard/admin/messages", label: "Messagerie", description: "Contacts et chat clients", icon: IconMessages, capability: "messages" },
  { href: "/dashboard/admin/team", label: "Équipe & Rôles", description: "Collaborateurs et permissions", icon: IconUsersGroup, capability: "team" },
  { href: "/dashboard/admin/system", label: "Système", description: "Maintenance, modules, logs", icon: IconServerCog, capability: "system" },
];

/**
 * Centre de Commandement — vue d'accueil de l'équipe : KPIs globaux
 * (CA SasPay, devis en attente, projets, messages), santé Neon/Groq/SasPay
 * et raccourcis. Les indicateurs financiers sont masqués sans la capacité
 * finance (DEVELOPER).
 */
export async function AdminOverview({ user }: { user: User }) {
  const role = user.role as Role;
  const showFinance = can(role, "finance");

  const [txSuccess, quotesPending, projectsInProgress, unreadContacts, unreadMessages, config, health] =
    await Promise.all([
      db.transaction.findMany({
        where: { status: "SUCCESS" },
        select: { amount: true },
      }),
      db.quoteRequest.count({ where: { status: "NEW" } }),
      db.clientProject.count({ where: { status: "IN_PROGRESS" } }),
      db.contactMessage.count({ where: { read: false } }),
      db.message.count({ where: { sender: "CLIENT", read: false } }),
      getSystemConfig(),
      getSystemHealth(),
    ]);

  const revenueFcfa = txSuccess.reduce((sum, tx) => sum + tx.amount, 0);
  const unreadTotal = unreadContacts + unreadMessages;
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Bandeau de bienvenue */}
      <div className="ds-shadow relative overflow-hidden rounded-2xl border border-[var(--db-border)] bg-gradient-to-r from-flame/12 via-[var(--db-surface)] to-[var(--db-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-[var(--db-text)]">
                Centre de Commandement
              </h2>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${ROLE_BADGE_CLASSES[role]}`}>
                {ROLE_LABELS[role]}
              </span>
              {config.maintenanceMode && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-400">
                  Maintenance active
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[var(--db-muted)]">
              Bonjour {user.name.split(" ")[0]} — {today}. Pilotage global de la plateforme Clément Labs.
            </p>
          </div>
          <AdminOverviewActions
            maintenanceMode={config.maintenanceMode}
            canFinance={showFinance}
            canSystemWrite={can(role, "system_write")}
          />
        </div>
      </div>

      {/* KPIs globaux */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {showFinance ? (
          <KpiCard
            icon={<IconCoin size={20} stroke={1.8} />}
            label="Chiffre d'affaires encaissé (SasPay)"
            value={formatMoney(revenueFcfa, "FCFA")}
            delta={`${txSuccess.length} transaction${txSuccess.length > 1 ? "s" : ""} réussie${txSuccess.length > 1 ? "s" : ""}`}
            delay={0}
          />
        ) : (
          <KpiCard
            icon={<IconGauge size={20} stroke={1.8} />}
            label="Transactions SasPay réussies"
            value={String(txSuccess.length)}
            delta="Accès financier restreint"
            deltaTone="neutral"
            delay={0}
          />
        )}
        <KpiCard
          icon={<IconFileInvoice size={20} stroke={1.8} />}
          label="Devis en attente de traitement"
          value={String(quotesPending)}
          delta="Références DEV-…"
          delay={0.05}
        />
        <KpiCard
          icon={<IconPackages size={20} stroke={1.8} />}
          label="Projets en cours de livraison"
          value={String(projectsInProgress)}
          delta="Pipeline Kanban"
          deltaTone="neutral"
          delay={0.1}
        />
        <KpiCard
          icon={<IconMessages size={20} stroke={1.8} />}
          label="Messages non lus"
          value={String(unreadTotal)}
          delta={`${unreadContacts} contact${unreadContacts > 1 ? "s" : ""} · ${unreadMessages} chat`}
          delay={0.15}
        />
      </div>

      {/* Santé système */}
      <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-[var(--db-text)]">Santé système</h3>
            <p className="mt-0.5 text-xs text-[var(--db-muted)]">
              Latence mesurée en direct — diagnostics relancés à chaque chargement
            </p>
          </div>
          {config.maintenanceMode && (
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
              Vitrine en maintenance
            </span>
          )}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {health.map((service) => (
            <div key={service.key} className="rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] p-4">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[service.status]}`} />
                <p className="text-sm font-semibold text-[var(--db-text)]">{service.name}</p>
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[var(--db-text)]">
                {STATUS_LABEL[service.status]}
                {service.latencyMs != null && (
                  <span className="ml-1.5 font-mono text-xs font-medium text-[var(--db-muted)]">
                    {service.latencyMs} ms
                  </span>
                )}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--db-muted)]">
                {service.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Raccourcis */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_LINKS.filter((link) => can(role, link.capability)).map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="ds-shadow group flex items-center gap-4 rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5 transition-colors hover:border-flame/40"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-flame/25 bg-flame/10 text-flame">
              <link.icon size={20} stroke={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[var(--db-text)]">{link.label}</p>
              <p className="mt-0.5 truncate text-xs text-[var(--db-muted)]">{link.description}</p>
            </div>
            <IconArrowRight
              size={16}
              stroke={2}
              className="shrink-0 text-[var(--db-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-flame"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
