"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  IconCircleCheck,
  IconClock,
  IconPlayerPlayFilled,
  IconAlertTriangle,
  IconLoader2,
  IconArrowRight,
  IconActivity,
} from "@tabler/icons-react";
import { liveTaskDeck } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

type TaskStatus = "queued" | "running" | "validation" | "done";

type DeckTask = {
  id: string;
  title: string;
  source: string;
  result: string;
  resultTone: "success" | "warning";
  steps: string[];
  status: TaskStatus;
  revealedSteps: number;
};

function buildInitialTasks(): DeckTask[] {
  return liveTaskDeck.tasks.map((task) => ({
    ...task,
    status: "queued",
    revealedSteps: 0,
  }));
}

const STATUS_META: Record<TaskStatus, { label: string; className: string }> = {
  queued: {
    label: "En file d'attente",
    className: "bg-surface-alt text-muted",
  },
  running: {
    label: "En cours",
    className: "bg-electric-soft text-electric",
  },
  validation: {
    label: "Validation requise",
    className: "bg-warning-soft text-warning",
  },
  done: {
    label: "Terminé",
    className: "bg-success-soft text-success",
  },
};

export function LiveTaskDeck() {
  const [tasks, setTasks] = useState<DeckTask[]>(buildInitialTasks);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const timers = timersRef.current;

    function schedule(callback: () => void, delay: number) {
      const timer = setTimeout(callback, delay);
      timers.push(timer);
    }

    function startTask(index: number) {
      setTasks((current) =>
        current.map((task, i) => (i === index ? { ...task, status: "running", revealedSteps: 0 } : task))
      );

      const task = liveTaskDeck.tasks[index];
      task.steps.forEach((_, stepIndex) => {
        schedule(() => {
          setTasks((current) =>
            current.map((t, i) => (i === index ? { ...t, revealedSteps: stepIndex + 1 } : t))
          );
        }, 900 + stepIndex * 1000);
      });

      schedule(() => {
        setTasks((current) =>
          current.map((t, i) => (i === index ? { ...t, status: "validation" } : t))
        );
      }, 900 + task.steps.length * 1000 + 400);
    }

    schedule(() => startTask(0), 900);

    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  function approve(index: number) {
    setTasks((current) =>
      current.map((task, i) => (i === index ? { ...task, status: "done" } : task))
    );

    const nextIndex = index + 1;
    if (nextIndex < liveTaskDeck.tasks.length) {
      const timer = setTimeout(() => {
        setTasks((current) =>
          current.map((task, i) => (i === nextIndex ? { ...task, status: "running", revealedSteps: 0 } : task))
        );
        const task = liveTaskDeck.tasks[nextIndex];
        task.steps.forEach((_, stepIndex) => {
          setTimeout(() => {
            setTasks((current) =>
              current.map((t, i) => (i === nextIndex ? { ...t, revealedSteps: stepIndex + 1 } : t))
            );
          }, 900 + stepIndex * 1000);
        });
        setTimeout(() => {
          setTasks((current) =>
            current.map((t, i) => (i === nextIndex ? { ...t, status: "validation" } : t))
          );
        }, 900 + task.steps.length * 1000 + 400);
      }, 800);
      timersRef.current.push(timer);
    } else {
      const resetTimer = setTimeout(() => {
        setTasks(buildInitialTasks());
        const startTimer = setTimeout(() => {
          setTasks((current) =>
            current.map((task, i) => (i === 0 ? { ...task, status: "running", revealedSteps: 0 } : task))
          );
          const task = liveTaskDeck.tasks[0];
          task.steps.forEach((_, stepIndex) => {
            setTimeout(() => {
              setTasks((current) =>
                current.map((t, i) => (i === 0 ? { ...t, revealedSteps: stepIndex + 1 } : t))
              );
            }, 900 + stepIndex * 1000);
          });
          setTimeout(() => {
            setTasks((current) =>
              current.map((t, i) => (i === 0 ? { ...t, status: "validation" } : t))
            );
          }, 900 + task.steps.length * 1000 + 400);
        }, 900);
        timersRef.current.push(startTimer);
      }, 3200);
      timersRef.current.push(resetTimer);
    }
  }

  const allDone = tasks.every((task) => task.status === "done");

  return (
    <section className="border-b border-line bg-surface py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Live Task Deck"
              title="Regardez nos agents travailler, en direct."
              description={liveTaskDeck.subtitle}
            />
            <ul className="mt-8 space-y-4">
              <li className="flex items-start gap-3">
                <IconActivity className="mt-0.5 h-5 w-5 shrink-0 text-electric" />
                <p className="text-sm leading-relaxed text-muted">
                  <span className="font-semibold text-foreground">Transparence totale</span> — chaque étape d&apos;un agent
                  est journalisée et visible dans votre Espace Client, rien ne se fait dans une boîte noire.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <IconCircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-electric" />
                <p className="text-sm leading-relaxed text-muted">
                  <span className="font-semibold text-foreground">Validation humaine</span> — les décisions sensibles
                  attendent votre approbation. L&apos;IA propose, vous disposez.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <IconArrowRight className="mt-0.5 h-5 w-5 shrink-0 text-electric" />
                <p className="text-sm leading-relaxed text-muted">
                  <span className="font-semibold text-foreground">Résultats mesurés</span> — chaque tâche se termine par
                  un résultat chiffré : score, écart, volume traité.
                </p>
              </li>
            </ul>
            <Link
              href="/services/automatisation-ia"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-electric transition-colors hover:text-electric-hover"
            >
              Découvrir l&apos;automatisation IA
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-background shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-soft rounded-full bg-success"></span>
                </span>
                <span className="font-display text-sm font-bold text-foreground">{liveTaskDeck.agentName}</span>
              </div>
              <span className="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-muted">
                {allDone ? "Cycle terminé — redémarrage" : "Démo en direct"}
              </span>
            </div>

            <div className="divide-y divide-line">
              {tasks.map((task, index) => {
                const meta = STATUS_META[task.status];
                return (
                  <div key={task.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{task.title}</p>
                        <p className="mt-0.5 truncate text-xs text-muted">{task.source}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.className}`}>
                        {meta.label}
                      </span>
                    </div>

                    {task.status === "running" || task.status === "validation" || task.status === "done" ? (
                      <ul className="mt-3 space-y-1.5">
                        {task.steps.map((step, stepIndex) => {
                          const revealed = stepIndex < task.revealedSteps || task.status === "done";
                          return (
                            <li
                              key={step}
                              className={`flex items-center gap-2 text-xs transition-opacity duration-300 ${
                                revealed ? "text-muted opacity-100" : "text-muted opacity-30"
                              }`}
                            >
                              {revealed ? (
                                <IconCircleCheck className="h-3.5 w-3.5 shrink-0 text-success" />
                              ) : (
                                <IconClock className="h-3.5 w-3.5 shrink-0" />
                              )}
                              {step}
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div>
                        {task.status === "done" ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                              task.resultTone === "success"
                                ? "bg-success-soft text-success"
                                : "bg-warning-soft text-warning"
                            }`}
                          >
                            {task.resultTone === "warning" ? (
                              <IconAlertTriangle className="h-3.5 w-3.5" />
                            ) : (
                              <IconCircleCheck className="h-3.5 w-3.5" />
                            )}
                            {task.result}
                          </span>
                        ) : task.status === "running" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-electric">
                            <IconLoader2 className="h-3.5 w-3.5 animate-spin" />
                            Traitement en cours...
                          </span>
                        ) : null}
                      </div>

                      {task.status === "validation" ? (
                        <button
                          type="button"
                          onClick={() => approve(index)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-violet px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-violet-hover"
                        >
                          <IconPlayerPlayFilled className="h-3.5 w-3.5" />
                          Approuver
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
