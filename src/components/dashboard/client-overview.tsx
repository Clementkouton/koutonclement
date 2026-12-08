import Link from "next/link";
import {
  IconRobot,
  IconBrain,
  IconClockHour4,
  IconCoin,
  IconArrowRight,
  IconActivity,
} from "@tabler/icons-react";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { AreaChart, type WeeklyPoint } from "@/components/dashboard/area-chart";
import { DonutChart } from "@/components/dashboard/donut-chart";
import { PLAN_LABELS } from "@/lib/utils";
import type { User } from "@prisma/client";

const CHANNEL_COLORS: Record<string, string> = {
  WhatsApp: "#22c55e",
  Web: "#f97316",
  Email: "#38bdf8",
  CRM: "#a78bfa",
};

/**
 * Portail Client (rôle CLIENT) — Workflows actifs, crédits IA, économies,
 * factures, et messagerie vers Clément.
 */
export async function ClientOverview({ user }: { user: User }) {
  const [workflows, weekly, activitiesThisMonth] = await Promise.all([
    db.workflow.findMany({ where: { userId: user.id }, orderBy: { runsThisMonth: "desc" } }),
    db.weeklyStat.findMany({ where: { userId: user.id }, orderBy: { weekStart: "asc" } }),
    db.aiActivity.count({
      where: { userId: user.id, createdAt: { gte: new Date(new Date().setDate(1)) } },
    }),
  ]);

  const activeWorkflows = workflows.filter((w) => w.status === "ACTIVE").length;
  const executionsThisMonth = weekly
    .filter((w) => w.weekStart.getTime() >= new Date(new Date().setDate(1) - 7).getTime())
    .reduce((sum, w) => sum + w.aiExecutions, 0) || activitiesThisMonth;
  const tasksSavedTotal = weekly.reduce((sum, w) => sum + w.tasksSaved, 0);
  const hoursSaved = Math.round(tasksSavedTotal * 0.4);
  const creditsBalance = user.creditsTotal - user.creditsUsed;

  const chartData: WeeklyPoint[] = weekly.map((w) => ({
    label: w.label,
    ai: w.aiExecutions,
    saved: w.tasksSaved,
  }));

  // Répartition par canal : somme des exécutions du mois par canal
  const channelTotals = workflows.reduce<Record<string, number>>((acc, w) => {
    acc[w.channel] = (acc[w.channel] ?? 0) + w.runsThisMonth;
    return acc;
  }, {});
  const donutSegments = Object.entries(channelTotals).map(([channel, value]) => ({
    label: channel,
    value,
    color: CHANNEL_COLORS[channel] ?? "#71717a",
  }));

  return (
    <div className="space-y-6">
      {/* Bandeau de bienvenue */}
      <div className="ds-shadow relative overflow-hidden rounded-2xl border border-[var(--db-border)] bg-gradient-to-r from-flame/12 via-[var(--db-surface)] to-[var(--db-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--db-text)]">
              Bonjour, {user.name.split(" ")[0]} !
            </h2>
            <p className="mt-1 text-sm text-[var(--db-muted)]">
              {user.planType
                ? `Plan actif : ${PLAN_LABELS[user.planType] ?? user.planType}${user.planRenewsAt ? ` — renouvellement le ${user.planRenewsAt.toLocaleDateString("fr-FR")}` : ""}`
                : "Aucun plan actif — rechargez vos crédits pour continuer."}
            </p>
          </div>
          <Link
            href="/dashboard/inbox"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.03]"
          >
            Contacter Clément
            <IconArrowRight size={15} stroke={2} />
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={<IconRobot size={20} stroke={1.8} />}
          label="Workflows actifs"
          value={String(activeWorkflows)}
          delta="+1 ce mois"
          delay={0}
        />
        <KpiCard
          icon={<IconBrain size={20} stroke={1.8} />}
          label="Messages / tâches traités par l'IA ce mois-ci"
          value={executionsThisMonth.toLocaleString("fr-FR")}
          delta="+18 %"
          delay={0.05}
        />
        <KpiCard
          icon={<IconClockHour4 size={20} stroke={1.8} />}
          label="Temps humain économisé"
          value={`${hoursSaved.toLocaleString("fr-FR")} h`}
          delta="≈ 12 h / semaine"
          delay={0.1}
        />
        <KpiCard
          icon={<IconCoin size={20} stroke={1.8} />}
          label="Solde crédits API"
          value={creditsBalance.toLocaleString("fr-FR")}
          delta={`sur ${user.creditsTotal.toLocaleString("fr-FR")}`}
          deltaTone="neutral"
          delay={0.15}
        />
      </div>

      {/* Graphiques */}
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-[var(--db-text)]">
                Évolution hebdomadaire
              </h3>
              <p className="text-xs text-[var(--db-muted)]">
                Exécutions IA vs tâches manuelles économisées — 9 dernières semaines
              </p>
            </div>
          </div>
          <AreaChart data={chartData} />
        </div>

        <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-6">
          <h3 className="font-display font-semibold text-[var(--db-text)]">
            Répartition par canal
          </h3>
          <p className="text-xs text-[var(--db-muted)]">Exécutions du mois par point de contact</p>
          <div className="mt-6">
            <DonutChart segments={donutSegments} />
          </div>
        </div>
      </div>

      {/* Tableau des automatisations récentes */}
      <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--db-border)] px-6 py-4">
          <h3 className="font-display font-semibold text-[var(--db-text)]">
            Automatisations récentes
          </h3>
          <Link
            href="/dashboard/activity"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-flame hover:underline"
          >
            <IconActivity size={13} stroke={1.8} />
            Voir tous les logs
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                <th className="px-6 py-3 font-medium">Workflow</th>
                <th className="px-4 py-3 font-medium">Canal</th>
                <th className="px-4 py-3 font-medium">Exécutions (mois)</th>
                <th className="px-4 py-3 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody>
              {workflows.map((wf) => (
                <tr
                  key={wf.id}
                  className="border-b border-[var(--db-border)]/60 transition-colors last:border-0 hover:bg-[var(--db-surface-2)]"
                >
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-[var(--db-text)]">{wf.name}</p>
                    <p className="mt-0.5 max-w-md truncate text-xs text-[var(--db-muted)]">
                      {wf.description}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--db-text)]"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: CHANNEL_COLORS[wf.channel] ?? "#71717a" }}
                      />
                      {wf.channel}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[var(--db-text)]">
                    {wf.runsThisMonth.toLocaleString("fr-FR")}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={wf.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
