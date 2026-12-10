import type { Metadata } from "next";
import { CalendarView } from "@/components/portal/CalendarView";
import { portalDemo } from "@/content/portal";

export const metadata: Metadata = {
  title: "Calendrier & sprints — Espace Client",
  robots: { index: false, follow: false },
};

export default function PortalCalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Calendrier &amp; sprints</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
          Démos, jalons et échéances
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Vue mois ou semaine des points hebdomadaires, des démos et des dates de mise en production. La démo
          hebdomadaire a lieu chaque jeudi à 10h (visio) et est enregistrée dans l&apos;espace.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <CalendarView events={portalDemo.monthEvents} />

        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-background p-5">
            <h2 className="font-display text-base font-bold text-foreground">Sprint en cours — S49</h2>
            <ul className="mt-3 space-y-2.5">
              {portalDemo.milestones.slice(0, 3).map((milestone) => (
                <li key={milestone.title} className="rounded-xl border border-line bg-surface p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-foreground">{milestone.title}</p>
                    <b className="font-display text-sm text-foreground">{milestone.progress} %</b>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-alt" aria-hidden="true">
                    <div className="h-full rounded-full bg-[#1D4ED8]" style={{ width: `${Math.max(milestone.progress, 4)}%` }} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted">{milestone.due}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-background p-5">
            <h2 className="font-display text-base font-bold text-foreground">Légende</h2>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4ED8]" aria-hidden="true" /> Réunions et démos
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-warning" aria-hidden="true" /> Échéances (factures, revues)
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-success" aria-hidden="true" /> Livraisons cibles
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Fuseau horaire : GMT+1 (Bénin). Les invitations visio sont envoyées par email et affichées ici
              automatiquement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
