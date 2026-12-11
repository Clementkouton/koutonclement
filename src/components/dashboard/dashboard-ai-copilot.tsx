"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconArrowUp,
  IconCheck,
  IconCopy,
  IconLoader2,
  IconRefresh,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/rbac";

// ============================================================
// DashboardAiCopilot — Assistant IA Groq disponible sur TOUTES
// les pages du dashboard : bouton flottant orange en bas à droite
// + raccourci ⌘J / Ctrl+J. Tiroir latéral avec actions rapides
// contextuelles (équipe / client), chat continu avec historique,
// copie des réponses et rendu Markdown léger.
// ============================================================

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const ADMIN_ACTIONS = [
  "Analyser mes revenus & devis en attente",
  "Résumer les demandes clients non traitées",
  "Diagnostiquer les derniers logs système",
  "Rédiger une proposition commerciale",
];

const CLIENT_ACTIONS = [
  "Analyser l'activité de mes automatisations",
  "Expliquer ma consommation de crédits",
  "Rédiger une demande au support",
];

/** Rendu Markdown léger et sûr (gras, code inline, listes, titres) — sans HTML brut. */
function MarkdownLite({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return (
            <p key={i} className="font-display text-[13px] font-bold text-[var(--db-text)]">
              {inline(trimmed.slice(4))}
            </p>
          );
        }
        if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
          return (
            <p key={i} className="font-display text-sm font-bold text-[var(--db-text)]">
              {inline(trimmed.replace(/^#+\s/, ""))}
            </p>
          );
        }
        if (/^[-*•]\s/.test(trimmed)) {
          return (
            <p key={i} className="flex gap-2 pl-1 text-[var(--db-text)]">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-flame" />
              <span>{inline(trimmed.replace(/^[-*•]\s/, ""))}</span>
            </p>
          );
        }
        return (
          <p key={i} className="text-[var(--db-text)]">
            {inline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

/** Découpe **gras** et `code` en JSX sûr. */
function inline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={i} className="rounded bg-[var(--db-surface-2)] px-1 py-0.5 font-mono text-[12px] text-flame">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function DashboardAiCopilot({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const historyRef = useRef<ChatTurn[]>([]);

  historyRef.current = history;
  const isTeam = role !== "CLIENT";
  const quickActions = isTeam ? ADMIN_ACTIONS : CLIENT_ACTIONS;

  // Raccourci ⌘J / Ctrl+J — ouvert sur toutes les pages du dashboard.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Auto-scroll du fil de discussion.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [history, loading]);

  const send = async (raw: string) => {
    const message = raw.trim().slice(0, 1000);
    if (!message || loading) return;
    setDraft("");
    const nextHistory = [...historyRef.current, { role: "user" as const, content: message }];
    setHistory(nextHistory);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/dashboard-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: nextHistory.slice(-8).slice(0, -1) }),
      });
      const result = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !result.reply) {
        throw new Error(result.error ?? "Le copilote est indisponible");
      }
      setHistory((prev) => [...prev, { role: "assistant", content: result.reply as string }]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur du copilote IA");
      setHistory((prev) => prev.slice(0, -1)); // retire la question restée sans réponse
      setDraft(message);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  };

  const copy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1600);
    } catch {
      toast.error("Copie impossible — sélectionnez le texte manuellement");
    }
  };

  return (
    <>
      {/* Bouton flottant orange */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2 rounded-full bg-flame px-5 py-3.5 text-sm font-bold text-night shadow-xl shadow-flame/30 transition-transform hover:scale-[1.04]",
          open && "pointer-events-none opacity-0"
        )}
        aria-label="Ouvrir l'Assistant IA"
      >
        <IconSparkles size={17} stroke={2.2} />
        <span className="hidden sm:inline">Assistant IA</span>
        <kbd className="hidden rounded-md bg-night/25 px-1.5 py-0.5 text-[10px] font-semibold sm:inline">⌘J</kbd>
      </button>

      {/* Tiroir latéral */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: 440, opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 440, opacity: 0.5 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-[440px] flex-col border-l border-[var(--db-border)] bg-[var(--db-surface)] shadow-2xl"
          >
            {/* En-tête */}
            <div className="flex items-center justify-between border-b border-[var(--db-border)] px-5 py-4">
              <div>
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[var(--db-text)]">
                  <IconSparkles size={16} stroke={2} className="text-flame" />
                  Assistant IA — Clément Labs
                </h3>
                <p className="mt-0.5 text-[11px] text-[var(--db-muted)]">
                  Groq · gpt-oss-120b — contexte temps réel {isTeam ? "équipe" : "client"}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {history.length > 0 && (
                  <button
                    onClick={() => setHistory([])}
                    className="rounded-lg p-2 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)] hover:text-flame"
                    aria-label="Nouvelle conversation"
                    title="Nouvelle conversation"
                  >
                    <IconRefresh size={15} stroke={1.8} />
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]"
                  aria-label="Fermer l'assistant"
                >
                  <IconX size={17} />
                </button>
              </div>
            </div>

            {/* Actions rapides contextuelles */}
            {history.length === 0 && (
              <div className="border-b border-[var(--db-border)] px-5 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--db-muted)]">
                  Actions rapides {isTeam ? "— mode équipe" : "— mode client"}
                </p>
                <div className="mt-2.5 flex flex-col gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action}
                      onClick={() => void send(action)}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--db-text)] transition-colors hover:border-flame/50 hover:text-flame"
                    >
                      {action}
                      <IconArrowUp size={13} stroke={2} className="shrink-0 rotate-45 text-[var(--db-muted)]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fil de discussion */}
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {history.length === 0 && (
                <div className="mt-6 text-center">
                  <IconSparkles size={34} stroke={1.3} className="mx-auto text-[var(--db-muted)]" />
                  <p className="mt-3 text-sm font-medium text-[var(--db-text)]">Bonjour ! Comment puis-je vous aider ?</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--db-muted)]">
                    {isTeam
                      ? "Analyse de vos revenus SasPay, devis en attente, diagnostics système ou rédaction commerciale."
                      : "Activité de vos automatisations, consommation de crédits ou demande au support."}
                  </p>
                </div>
              )}
              {history.map((turn, i) => (
                <div key={i} className={cn("flex", turn.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[92%] rounded-2xl px-4 py-3",
                      turn.role === "user"
                        ? "rounded-br-md bg-flame text-night"
                        : "rounded-bl-md border border-[var(--db-border)] bg-[var(--db-bg)]"
                    )}
                  >
                    {turn.role === "user" ? (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{turn.content}</p>
                    ) : (
                      <>
                        <MarkdownLite text={turn.content} />
                        <div className="mt-2 flex justify-end">
                          <button
                            onClick={() => void copy(turn.content, i)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-[var(--db-muted)] transition-colors hover:text-flame"
                          >
                            {copiedIndex === i ? (
                              <>
                                <IconCheck size={11} stroke={2.4} className="text-green-400" />
                                Copié
                              </>
                            ) : (
                              <>
                                <IconCopy size={11} stroke={1.8} />
                                Copier
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-[var(--db-border)] bg-[var(--db-bg)] px-4 py-3">
                    <IconLoader2 size={15} className="animate-spin text-flame" />
                    <span className="text-xs text-[var(--db-muted)]">Analyse en cours…</span>
                  </div>
                </div>
              )}
            </div>

            {/* Saisie */}
            <div className="border-t border-[var(--db-border)] p-4">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send(draft);
                    }
                  }}
                  rows={2}
                  autoComplete="off"
                  placeholder="Posez votre question au copilote… (Entrée pour envoyer)"
                  className="flex-1 resize-none rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none"
                />
                <button
                  onClick={() => void send(draft)}
                  disabled={loading || !draft.trim()}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-flame text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.05] disabled:opacity-50"
                  aria-label="Envoyer au copilote"
                >
                  {loading ? <IconLoader2 size={16} className="animate-spin" /> : <IconArrowUp size={17} stroke={2.4} />}
                </button>
              </div>
              <p className="mt-2 text-[10px] text-[var(--db-muted)]">
                Propulsé par Groq (openai/gpt-oss-120b) — contexte cloisonné à votre périmètre.
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
