import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { portalDemo, projectStatusMeta, type DeliverableStatus } from "@/content/portal";
import { DeliverableChecklist, type PortalDeliverable } from "@/components/portal/DeliverableChecklist";
import { IconRocket, IconClock, IconAlertTriangle, IconCalendarEvent } from "@tabler/icons-react";

export const metadata: Metadata = {
  title: "Mes projets — Espace Client",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const statusIcon: Record<string, typeof IconClock> = {
  AUDIT: IconAlertTriangle,
  IN_PROGRESS: IconClock,
  DEPLOYED: IconRocket,
};

export default async function PortalProjectsPage() {
  const session = await getSession();

  type RealProject = {
    id: string;
    title: string;
    description: string;
    status: string;
    progress: number;
    deliverables: unknown;
    updatedAt: Date;
  };

  let realProjects: RealProject[] = [];
  try {
    realProjects = session
      ? await prisma.project.findMany({
          where: { userId: session.userId },
          orderBy: { updatedAt: "desc" },
        })
      : [];
  } catch {
    realProjects = [];
  }

  const usingDemo = realProjects.length === 0;

  /* Livrables : depuis le champ JSON du premier projet réel, sinon données démo interactives. */
  const firstReal = realProjects[0] ?? null;
  const deliverableRows: PortalDeliverable[] = usingDemo
    ? portalDemo.deliverables
    : (() => {
        const raw: unknown = firstReal?.deliverables;
        if (!Array.isArray(raw)) return [];
        return raw
          .filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === "object")
          .map((row, index) => ({
            id: typeof row.id === "string" ? row.id : `liv-${index}`,
            title: typeof row.title === "string" ? row.title : "Livrable",
            sprint: typeof row.sprint === "string" ? row.sprint : "Sprint en cours",
            status: (typeof row.status === "string" && ["pending", "delivered", "validated"].includes(row.status)
              ? (row.status as DeliverableStatus)
              : "delivered") as DeliverableStatus,
          }));
      })();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Projets &amp; livrables</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
          {usingDemo ? "Trois projets suivis (données de démonstration)" : "Vos projets en cours"}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Chaque projet affiche son statut, sa progression et son prochain jalon. Les démonstrations hebdomadaires
          correspondent à la ligne « Démo hebdomadaire » du calendrier.
        </p>
      </div>

      {/* Validation des livrables en un clic */}
      {deliverableRows.length > 0 ? (
        <DeliverableChecklist projectId={usingDemo ? undefined : firstReal?.id} initial={deliverableRows} />
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        {usingDemo
          ? portalDemo.projects.map((project) => {
              const meta = projectStatusMeta[project.status] ?? projectStatusMeta.IN_PROGRESS;
              const Icon = statusIcon[project.status] ?? IconClock;
              return (
                <article key={project.title} className="rounded-2xl border border-line bg-background p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${meta.className}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-base font-bold text-foreground">{project.title}</h2>
                        <span className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.className}`}>
                          {meta.label}
                        </span>
                      </div>
                    </div>
                    <b className="font-display text-2xl text-foreground">{project.progress} %</b>
                  </div>
                  <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface-alt" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${project.progress === 100 ? "bg-success" : "bg-[#1D4ED8]"}`}
                      style={{ width: `${Math.min(project.progress, 100)}%` }}
                    />
                  </div>
                  <dl className="mt-4 grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
                    <div className="flex gap-1.5">
                      <dt className="font-semibold text-foreground">Budget :</dt>
                      <dd className="text-muted">{project.budget}</dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt className="font-semibold text-foreground">Consommé :</dt>
                      <dd className="text-muted">{project.spent}</dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt className="font-semibold text-foreground">Échéance :</dt>
                      <dd className="text-muted">{project.due}</dd>
                    </div>
                    <div className="flex gap-1.5">
                      <dt className="font-semibold text-foreground">Livraison cible :</dt>
                      <dd className="text-muted">{project.due}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-electric-soft px-3.5 py-2.5 text-xs font-semibold text-electric">
                    <IconCalendarEvent className="h-4 w-4 shrink-0" />
                    {project.nextMilestone}
                  </p>
                </article>
              );
            })
          : realProjects.map((project) => {
              const meta = projectStatusMeta[project.status] ?? projectStatusMeta.IN_PROGRESS;
              const Icon = statusIcon[project.status] ?? IconClock;
              return (
                <article key={project.id} className="rounded-2xl border border-line bg-background p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${meta.className}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-base font-bold text-foreground">{project.title}</h2>
                        <span className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.className}`}>
                          {meta.label}
                        </span>
                      </div>
                    </div>
                    <b className="font-display text-2xl text-foreground">{project.progress} %</b>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>
                  <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface-alt" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${project.progress === 100 ? "bg-success" : "bg-[#1D4ED8]"}`}
                      style={{ width: `${Math.min(project.progress, 100)}%` }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-muted">Dernière mise à jour : {project.updatedAt.toLocaleDateString("fr-FR")}</p>
                </article>
              );
            })}
      </div>
    </div>
  );
}
