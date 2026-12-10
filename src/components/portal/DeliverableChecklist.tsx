"use client";

import { useState, useTransition } from "react";
import { IconCircleCheck, IconLoader2 } from "@tabler/icons-react";
import { toggleDeliverable, initialPortalActionResult } from "@/actions/portal";
import { deliverableStatusMeta, type DeliverableStatus } from "@/content/portal";

/* Suivi des sprints et validation des livrables en un clic.
   - Projet réel (base connectée) : la validation est persistée via l'action serveur `toggleDeliverable`.
   - Mode démo (base indisponible) : l'état est conservé localement le temps de la session. */

export type PortalDeliverable = {
  id: string;
  sprint: string;
  title: string;
  status: DeliverableStatus;
};

export function DeliverableChecklist({ projectId, initial }: { projectId?: string; initial: PortalDeliverable[] }) {
  const [rows, setRows] = useState<PortalDeliverable[]>(initial);
  const [notice, setNotice] = useState(initialPortalActionResult);
  const [pending, startTransition] = useTransition();

  function update(id: string, nextStatus: DeliverableStatus) {
    setRows((previous) => previous.map((row) => (row.id === id ? { ...row, status: nextStatus } : row)));
    if (projectId) {
      startTransition(async () => {
        const result = await toggleDeliverable(projectId, id, nextStatus);
        setNotice(result);
      });
    } else {
      setNotice({ status: "success", message: "Validation enregistrée (mode démonstration — base non connectée)." });
    }
  }

  const sprints = Array.from(new Set(rows.map((row) => row.sprint)));
  const validatedCount = rows.filter((row) => row.status === "validated").length;

  return (
    <div className="rounded-2xl border border-line bg-background p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-foreground">Sprints &amp; livrables</h2>
          <p className="mt-0.5 text-xs text-muted">
            Validez en un clic les livrables déposés par l&apos;équipe — {validatedCount}/{rows.length} validés.
          </p>
        </div>
        {pending ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric">
            <IconLoader2 className="h-3.5 w-3.5 animate-spin" />
            Enregistrement...
          </span>
        ) : null}
      </div>

      {sprints.map((sprint) => (
        <div key={sprint} className="mt-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{sprint}</p>
          <ul className="mt-2 space-y-2">
            {rows
              .filter((row) => row.sprint === sprint)
              .map((row) => {
                const meta = deliverableStatusMeta[row.status];
                return (
                  <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{row.title}</p>
                      <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.className}`}>
                        {meta.label}
                      </span>
                    </div>
                    {row.status === "validated" ? (
                      <button
                        type="button"
                        onClick={() => update(row.id, "delivered")}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
                      >
                        <IconCircleCheck className="h-3.5 w-3.5 text-success" />
                        Annuler la validation
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        {row.status === "delivered" ? (
                          <button
                            type="button"
                            onClick={() => update(row.id, "pending")}
                            className="rounded-full border border-line bg-background px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
                          >
                            À reprendre
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => update(row.id, "validated")}
                          disabled={pending}
                          className="inline-flex items-center gap-1.5 rounded-full bg-success px-3.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          <IconCircleCheck className="h-3.5 w-3.5" />
                          Valider en un clic
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      ))}

      {notice.message ? (
        <p
          role="status"
          className={`mt-4 rounded-xl px-4 py-3 text-xs font-medium ${
            notice.status === "success" ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
          }`}
        >
          {notice.message}
        </p>
      ) : null}
    </div>
  );
}
