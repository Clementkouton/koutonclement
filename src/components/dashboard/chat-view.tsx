"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { IconSend, IconLoader2 } from "@tabler/icons-react";
import { sendMessage, markAdminMessagesRead } from "@/app/dashboard/actions";
import { initials, cn } from "@/lib/utils";

export interface ChatMessageData {
  id: string;
  sender: "CLIENT" | "ADMIN";
  body: string;
  createdAt: string;
}

interface ChatViewProps {
  messages: ChatMessageData[];
  clientName: string;
}

/** Messagerie client ↔ Clément Kouton (persistée en base via Server Actions). */
export function ChatView({ messages, clientName }: ChatViewProps) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [isSending, startSending] = useTransition();
  const [isRefreshing, startRefreshing] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Marque les messages de Clément comme lus + rafraîchissement périodique
  useEffect(() => {
    markAdminMessagesRead().catch(() => {});
    const interval = setInterval(() => {
      startRefreshing(() => router.refresh());
    }, 15000);
    return () => clearInterval(interval);
  }, [router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setDraft("");
    startSending(async () => {
      try {
        await sendMessage(clean);
        router.refresh();
      } catch {
        setDraft(clean); // restaure le brouillon en cas d'erreur
      }
    });
  };

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="ds-shadow mx-auto flex h-[calc(100vh-11rem)] max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
      {/* En-tête conversation — séparé par une fine ligne */}
      <div className="flex items-center gap-3 border-b border-[var(--border-soft)] px-6 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-flame to-honey font-display text-sm font-bold text-[var(--on-accent)]">
          {initials("Clément Kouton")}
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-[var(--db-text)]">Clément Kouton — Clément Labs</p>
          <p className="flex items-center gap-1.5 text-xs text-[var(--db-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 pulse-dot" />
            En ligne — suit vos livrables et ajustements
          </p>
        </div>
        {isRefreshing && (
          <IconLoader2 size={16} className="animate-spin text-[var(--db-muted)]" />
        )}
      </div>

      {/* Fil de messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-sm text-[var(--db-muted)]">
              Démarrez la conversation — posez vos questions, demandez des ajustements ou partagez
              vos retours.
            </p>
          </div>
        )}
        {messages.map((msg) => {
          const isAdmin = msg.sender === "ADMIN";
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={cn("flex gap-3", isAdmin ? "" : "flex-row-reverse")}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-[11px] font-bold",
                  isAdmin
                    ? "bg-gradient-to-br from-flame to-honey text-[var(--on-accent)]"
                    : "bg-[var(--db-surface-2)] text-[var(--db-muted)]"
                )}
              >
                {isAdmin ? "CK" : initials(clientName)}
              </span>
              <div className={cn("max-w-[78%]", isAdmin ? "" : "flex flex-col items-end")}>
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    isAdmin
                      ? "rounded-tl-sm bg-[var(--db-surface-2)] text-[var(--db-text)]"
                      : "rounded-tr-sm bg-flame/15 text-[var(--db-text)] border border-flame/25"
                  )}
                >
                  {msg.body}
                </div>
                <p className="mt-1 px-1 text-[10px] text-[var(--db-muted)]">
                  {formatTime(msg.createdAt)}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Saisie — zone moderne sur fond de surface secondaire */}
      <form onSubmit={send} className="flex items-center gap-3 border-t border-[var(--border-soft)] bg-[var(--db-surface-2)] px-5 py-4">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Écrire un message à Clément…"
          className="h-11 flex-1 rounded-xl border border-[var(--db-border)] bg-[var(--db-surface)] px-4 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSending || !draft.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-flame to-honey text-[var(--on-accent)] transition-transform hover:scale-105 disabled:opacity-50"
          aria-label="Envoyer"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isSending ? (
              <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <IconLoader2 size={18} className="animate-spin" />
              </motion.span>
            ) : (
              <motion.span key="send" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <IconSend size={18} stroke={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </form>
    </div>
  );
}
