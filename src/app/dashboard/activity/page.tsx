import { Suspense } from "react";
import { redirect } from "next/navigation";
import { IconClock, IconBrain } from "@tabler/icons-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ActivityFilters } from "@/components/dashboard/activity-filters";
import { formatDateTime } from "@/lib/utils";

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; days?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { status, days } = await searchParams;

  const where: Record<string, unknown> = { userId: user.id };
  if (status === "SUCCESS" || status === "FAILED" || status === "RUNNING") {
    where.status = status;
  }
  if (days) {
    const n = parseInt(days, 10);
    if (!Number.isNaN(n) && n > 0) {
      const since = new Date();
      since.setDate(since.getDate() - n);
      since.setHours(0, 0, 0, 0);
      where.createdAt = { gte: since };
    }
  }

  const activities = await db.aiActivity.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 120,
  });

  const total = activities.length;
  const succeeded = activities.filter((a) => a.status === "SUCCESS").length;
  const successRate = total > 0 ? Math.round((succeeded / total) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">
            Journal des exécutions IA
          </h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            {total} exécution{total > 1 ? "s" : ""} affichée{total > 1 ? "s" : ""} · taux de
            succès {successRate} %
          </p>
        </div>
        <Suspense>
          <ActivityFilters />
        </Suspense>
      </div>

      {/* Journal */}
      <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <IconBrain size={36} stroke={1.4} className="text-[var(--db-muted)]" />
            <p className="mt-4 text-sm text-[var(--db-muted)]">
              Aucune exécution ne correspond à ces filtres.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--db-border)]">
            {activities.map((activity) => (
              <li
                key={activity.id}
                className="flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-[var(--db-surface-2)] sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--db-text)]">
                    {activity.description}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--db-muted)]">
                    <span className="font-medium">{activity.workflowName}</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[var(--db-surface-2)] px-2 py-0.5">
                      {activity.channel}
                    </span>
                    {activity.durationSec > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <IconClock size={12} stroke={1.8} />
                        {activity.durationSec} s
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-4 sm:justify-end">
                  <span className="text-xs text-[var(--db-muted)]">
                    {formatDateTime(activity.createdAt)}
                  </span>
                  <StatusBadge status={activity.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
