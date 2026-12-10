"use client";

import { useMemo, useState } from "react";
import { IconChevronLeft, IconChevronRight, IconCalendarEvent } from "@tabler/icons-react";

/* Vue Calendrier & Sprints : mois ou semaine, navigation fluide, jalons positionnés.
   Les jalons viennent de portal.ts (monthEvents). Démarrage : décembre 2026. */

type PortalEvent = { date: string; title: string; tone: "info" | "warning" | "success" };

const monthNames = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const dayNames = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];

const toneClass: Record<PortalEvent["tone"], string> = {
  info: "bg-electric-soft text-electric",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
};

function isoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function CalendarView({ events }: { events: PortalEvent[] }) {
  const [view, setView] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState({ year: 2026, month: 11 }); // décembre 2026
  const todayIso = "2026-12-09";

  const weeks = useMemo(() => {
    const firstDay = new Date(cursor.year, cursor.month, 1);
    const offset = (firstDay.getDay() + 6) % 7; // semaine commençant lundi
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const cells: (number | null)[] = Array(offset).fill(null);
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
    while (cells.length % 7 !== 0) cells.push(null);
    const rows: (number | null)[][] = [];
    for (let index = 0; index < cells.length; index += 7) rows.push(cells.slice(index, index + 7));
    return rows;
  }, [cursor]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, PortalEvent[]>();
    for (const event of events) {
      map.set(event.date, [...(map.get(event.date) ?? []), event]);
    }
    return map;
  }, [events]);

  function shiftMonth(delta: number) {
    setCursor((previous) => {
      const next = new Date(previous.year, previous.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  /* Vue semaine : la semaine du 9 décembre 2026 (démo) */
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(2026, 11, 7 + index); // lun 7 → dim 13 décembre
      return { iso: isoDate(date.getFullYear(), date.getMonth(), date.getDate()), day: date.getDate(), label: `${dayNames[index]} ${date.getDate()}` };
    });
  }, []);

  return (
    <div className="rounded-2xl border border-line bg-background p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Mois précédent"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-foreground"
          >
            <IconChevronLeft className="h-4 w-4" />
          </button>
          <p className="font-display text-base font-bold capitalize text-foreground">
            {monthNames[cursor.month]} {cursor.year}
          </p>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Mois suivant"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-foreground"
          >
            <IconChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1">
          {(["month", "week"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setView(item)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                view === item ? "bg-background text-electric shadow-sm" : "text-muted hover:text-foreground"
              }`}
            >
              {item === "month" ? "Mois" : "Semaine"}
            </button>
          ))}
        </div>
      </div>

      {view === "month" ? (
        <div className="mt-5">
          <div className="grid grid-cols-7 gap-1.5">
            {dayNames.map((name) => (
              <p key={name} className="pb-1 text-center text-[10px] font-bold uppercase tracking-wider text-muted">
                {name}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {weeks.flat().map((day, index) => {
              if (day === null) return <div key={`empty-${index}`} className="min-h-20 rounded-lg bg-surface/50" aria-hidden="true" />;
              const iso = isoDate(cursor.year, cursor.month, day);
              const dayEvents = eventsByDate.get(iso) ?? [];
              return (
                <div
                  key={iso}
                  className={`min-h-20 rounded-lg border p-1.5 transition-colors ${
                    iso === todayIso ? "border-electric bg-electric-soft" : "border-line bg-surface hover:border-electric"
                  }`}
                >
                  <p className={`text-[10px] font-bold ${iso === todayIso ? "text-electric" : "text-muted"}`}>{day}</p>
                  <div className="mt-1 space-y-1">
                    {dayEvents.map((event) => (
                      <p
                        key={event.title}
                        title={event.title}
                        className={`cursor-default truncate rounded px-1.5 py-0.5 text-[9px] font-semibold leading-tight ${toneClass[event.tone]}`}
                      >
                        {event.title}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-2.5">
          {weekDays.map((day) => {
            const dayEvents = eventsByDate.get(day.iso) ?? [];
            return (
              <div
                key={day.iso}
                className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${
                  day.iso === todayIso ? "border-electric bg-electric-soft" : "border-line bg-surface"
                }`}
              >
                <span className="inline-flex w-16 shrink-0 items-center gap-1.5 text-xs font-bold capitalize text-foreground">
                  <IconCalendarEvent className="h-3.5 w-3.5 text-electric" />
                  {day.label}
                </span>
                {dayEvents.length > 0 ? (
                  <div className="flex flex-1 flex-wrap gap-2">
                    {dayEvents.map((event) => (
                      <span key={event.title} className={`rounded-full px-3 py-1 text-xs font-semibold ${toneClass[event.tone]}`}>
                        {event.title}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="flex-1 text-xs text-muted">—</span>
                )}
              </div>
            );
          })}
          <p className="pt-2 text-xs text-muted">
            Semaine de démonstration (7-13 décembre 2026) — utilisez la vue mois et les flèches pour naviguer.
          </p>
        </div>
      )}
    </div>
  );
}
