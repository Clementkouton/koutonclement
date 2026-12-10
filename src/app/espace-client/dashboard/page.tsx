import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight, IconCalendarEvent, IconCircleCheck, IconRocket, IconClock, IconAlertTriangle } from "@tabler/icons-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { portalDemo, projectStatusMeta, invoiceStatusMeta, runStatusMeta } from "@/content/portal";
import { Sparkline, StackedBars, Donut } from "@/components/portal/charts";

export const metadata: Metadata = {
  title: "Vue d'ensemble — Espace Client",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type ProjectRow = {
  id: string;
  title: string;
  status: string;
  progress: number;
};

const statusIcon: Record<string, typeof IconClock> = {
  AUDIT: IconAlertTriangle,
  IN_PROGRESS: IconClock,
  DEPLOYED: IconRocket,
};

export default async function DashboardOverviewPage() {
  const session = await getSession();

  let realProjects: ProjectRow[] = [];
  try {
    realProjects = session
      ? await prisma.project.findMany({
          where: { userId: session.userId },
          orderBy: { updatedAt: "desc" },
          select: { id: true, title: true, status: true, progress: true },
        })
      : [];
  } catch {
    realProjects = [];
  }

  const usingDemoProjects = realProjects.length === 0;
  const projects = usingDemoProjects ? portalDemo.projects : realProjects;
  const firstName = session?.name?.split(" ")[0] ?? portalDemo.user.name.split(" ")[0];

  return (
    <div className="space-y-6">
      {/* En-tête de bienvenue */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Vue d&apos;ensemble</p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Bonjour {firstName} 👋
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Voici l&apos;état de vos projets, de vos agents et de vos livrables cette semaine.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
        >
          Nouvelle demande
          <IconArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {portalDemo.statCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-line bg-background p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{card.label}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="mt-3 whitespace-nowrap font-display text-2xl font-bold tracking-tight text-foreground">
                {card.value}
                <span className="ml-1 text-sm font-semibold text-muted">{card.unit}</span>
              </p>
              <Sparkline points={card.spark} className="h-9 w-[110px]" />
            </div>
            <p
              className={`mt-2 text-xs font-medium ${
                card.trend === "up" ? "text-success" : "text-muted"
              }`}
            >
              {card.delta}
            </p>
          </div>
        ))}
      </div>

      {/* Graphiques */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-2xl border border-line bg-background p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">{portalDemo.weeklyExecutions.title}</h2>
              <p className="mt-0.5 text-xs text-muted">Six dernières semaines — {portalDemo.weeklyExecutions.unit}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {portalDemo.weeklyExecutions.series.map((serie) => (
                <span key={serie.name} className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: serie.color }} />
                  {serie.name}
                </span>
              ))}
            </div>
          </div>
          <StackedBars
            labels={portalDemo.weeklyExecutions.weeks}
            series={portalDemo.weeklyExecutions.series}
            className="mt-5 w-full"
          />
        </div>

        <div className="rounded-2xl border border-line bg-background p-5">
          <h2 className="font-display text-base font-bold text-foreground">Répartition par pôle</h2>
          <p className="mt-0.5 text-xs text-muted">Part des exécutions par pôle sur 30 jours</p>
          <div className="mt-3 flex items-center gap-5">
            <Donut segments={portalDemo.polesDonut} className="h-[150px] w-[150px] shrink-0" />
            <ul className="min-w-0 space-y-2">
              {portalDemo.polesDonut.map((segment) => (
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
        </div>
      </div>

      {/* Jalons hebdomadaires */}
      <div className="rounded-2xl border border-line bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-foreground">Jalons hebdomadaires en cours</h2>
          <span className="rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric">
            Démo hebdomadaire chaque jeudi, 10h
          </span>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {portalDemo.milestones.map((milestone) => (
            <li key={milestone.title} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{milestone.week}</p>
                  <p className="mt-0.5 truncate text-sm font-bold text-foreground">{milestone.title}</p>
                </div>
                <b className="font-display text-lg text-foreground">{milestone.progress} %</b>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-alt" aria-hidden="true">
                <div
                  className={`h-full rounded-full ${milestone.progress === 0 ? "bg-warning" : milestone.progress === 100 ? "bg-success" : "bg-[#1D4ED8]"}`}
                  style={{ width: `${Math.max(milestone.progress, 4)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted">{milestone.due}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Projets */}
      <div className="rounded-2xl border border-line bg-background p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-foreground">
            {usingDemoProjects ? "Vos projets (données de démonstration)" : "Vos projets"}
          </h2>
          <Link href="/espace-client/dashboard/projets" className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric">
            Tout voir
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <ul className="mt-4 space-y-4">
          {projects.slice(0, 3).map((project) => {
            const meta = projectStatusMeta[project.status] ?? projectStatusMeta.IN_PROGRESS;
            const Icon = statusIcon[project.status] ?? IconClock;
            return (
              <li key={project.title} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${meta.className}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">{project.title}</p>
                      <p className="text-xs text-muted">{meta.label}</p>
                    </div>
                  </div>
                  <b className="font-display text-lg text-foreground">{project.progress} %</b>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-alt" aria-hidden="true">
                  <div
                    className={`h-full rounded-full ${project.progress === 100 ? "bg-success" : "bg-[#1D4ED8]"}`}
                    style={{ width: `${Math.min(project.progress, 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {"nextMilestone" in project ? project.nextMilestone : "Prochaine étape planifiée avec votre chef de projet"}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Activité récente + Factures */}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-line bg-background p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-foreground">Exécutions récentes</h2>
            <Link href="/espace-client/dashboard/activite" className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric">
              Tout voir
              <IconArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {portalDemo.agentRuns.slice(0, 5).map((run) => {
              const meta = runStatusMeta[run.status];
              return (
                <li key={run.id} className="flex items-start gap-3 py-3">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{run.task}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {run.agent} · {run.at} · {run.duration}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${meta.className}`}>
                    {meta.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-background p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-foreground">Dernières factures</h2>
              <Link href="/espace-client/dashboard/factures" className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric">
                Tout voir
                <IconArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="mt-3 space-y-3">
              {portalDemo.invoices.slice(0, 3).map((invoice) => {
                const meta = invoiceStatusMeta[invoice.status];
                return (
                  <li key={invoice.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{invoice.id}</p>
                      <p className="truncate text-xs text-muted">{invoice.label}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-foreground">{invoice.amount}</p>
                      <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.className}`}>
                        {meta.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-background p-5">
            <h2 className="font-display text-base font-bold text-foreground">Prochains rendez-vous</h2>
            <ul className="mt-3 space-y-2.5">
              {portalDemo.calendar.map((event) => (
                <li key={event.day} className="flex items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-electric-soft px-2 py-1 text-xs font-bold text-electric">
                    <IconCalendarEvent className="h-3.5 w-3.5" />
                    {event.day}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-muted">{event.event}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
              <IconCircleCheck className="h-3.5 w-3.5 text-success" />
              Toutes les démos hebdomadaires sont enregistrées et partagées dans l&apos;espace.
            </p>
          </div>
        </div>
      </div>

      {/* Livrables en attente */}
      {session ? (
        <p className="text-xs text-muted">
          Connecté en tant que {session.email} ({session.role.toLowerCase()}). Les livrables et la progression
          proviennent de la base de données quand elle est connectée ; sinon ce sont des données de démonstration.
        </p>
      ) : null}
    </div>
  );
}
