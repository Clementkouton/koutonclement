import type { Metadata } from "next";
import { portalDemo, runStatusMeta } from "@/content/portal";
import { Donut } from "@/components/portal/charts";

export const metadata: Metadata = {
  title: "Activité agents — Espace Client",
  robots: { index: false, follow: false },
};

export default function PortalActivityPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Activité agents</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
          Ce que vos agents ont exécuté
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Journal des exécutions des agents IA et n8n sur vos projets : réussies, à valider, en escalade. Les
          exécutions marquées « À valider » attendent votre décision avant de continuer.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.8fr]">
        <div className="rounded-2xl border border-line bg-background p-5">
          <h2 className="font-display text-base font-bold text-foreground">Répartition (30 jours)</h2>
          <div className="mt-3 flex items-center gap-4">
            <Donut segments={portalDemo.statusDonut} className="h-[140px] w-[140px] shrink-0" />
            <ul className="min-w-0 space-y-2">
              {portalDemo.statusDonut.map((segment) => (
                <li key={segment.label} className="flex items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-2 text-muted">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: segment.color }} />
                    {segment.label}
                  </span>
                  <b className="text-foreground">{segment.value} %</b>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 rounded-xl bg-warning-soft px-3.5 py-3 text-xs leading-relaxed text-warning">
            <b>1 exécution en escalade hier :</b> demande de prolongation hors règles. L&apos;agent a refusé
            d&apos;agir et a transmis la décision à votre équipe — comportement attendu.
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-background">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-base font-bold text-foreground">Journal des exécutions</h2>
            <p className="mt-0.5 text-xs text-muted">8 dernières exécutions — journal complet conservé 12 mois</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[10px] font-bold uppercase tracking-wider text-muted">
                  <th className="px-5 py-3">Tâche</th>
                  <th className="px-3 py-3">Agent</th>
                  <th className="px-3 py-3">Statut</th>
                  <th className="px-3 py-3">Durée</th>
                  <th className="px-5 py-3">Horodatage</th>
                </tr>
              </thead>
              <tbody>
                {portalDemo.agentRuns.map((run) => {
                  const meta = runStatusMeta[run.status];
                  return (
                    <tr key={run.id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 font-medium text-foreground">{run.task}</td>
                      <td className="px-3 py-3 text-muted">{run.agent}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${meta.className}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-muted">{run.duration}</td>
                      <td className="px-5 py-3 text-muted">{run.at}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
