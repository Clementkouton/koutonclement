"use client";

import { useEffect, useRef, useState } from "react";
import { IconSend } from "@tabler/icons-react";

/* Messagerie interactive : fil de discussion avec l'équipe Webgiverse.
   Réponse automatique d'accusé (démo) — en production, l'envoi passera par une
   Server Action persistée en base et notifiée au chef de projet. */

type ThreadMessage = { from: "me" | "team"; text: string; at: string };

const autoReplies = [
  "Reçu ! KOUTON Clément a noté votre message — il vous répond sous 24 h ouvrées, en général bien avant.",
  "Merci pour votre retour : c'est transmis à l'équipe et ajouté à l'ordre du jour de la prochaine démo hebdomadaire.",
  "Message enregistré ✓ Si le sujet est urgent, la hotline WhatsApp reste le canal le plus rapide (jours ouvrés).",
];

export function MessageThread({
  conversations,
  initialThread,
}: {
  conversations: { id: string; from: string; subject: string; at: string; unread: boolean }[];
  initialThread: ThreadMessage[];
}) {
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? "msg-1");
  const [messages, setMessages] = useState<ThreadMessage[]>(initialThread);
  const [draft, setDraft] = useState("");
  const [replyIndex, setReplyIndex] = useState(0);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, []);

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setMessages((previous) => [...previous, { from: "me", text, at: "À l'instant" }]);
    setTyping(true);
    const timer = setTimeout(() => {
      setTyping(false);
      setMessages((previous) => [
        ...previous,
        { from: "team", text: autoReplies[replyIndex % autoReplies.length], at: "À l'instant" },
      ]);
      setReplyIndex((value) => value + 1);
    }, 1400);
    timersRef.current.push(timer);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      {/* Conversations */}
      <ul className="space-y-2">
        {conversations.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              onClick={() => setActiveId(conversation.id)}
              className={`w-full rounded-2xl border px-4 py-3 text-left transition-colors ${
                activeId === conversation.id ? "border-electric bg-electric-soft" : "border-line bg-background hover:border-electric"
              }`}
            >
              <p className="flex items-center justify-between gap-2 text-sm font-bold text-foreground">
                {conversation.subject}
                {conversation.unread ? <span className="h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true" /> : null}
              </p>
              <p className="mt-1 text-xs text-muted">
                {conversation.from} · {conversation.at}
              </p>
            </button>
          </li>
        ))}
      </ul>

      {/* Fil actif */}
      <div className="flex min-h-[420px] flex-col rounded-2xl border border-line bg-background">
        <div className="border-b border-line px-5 py-3.5">
          <p className="text-sm font-bold text-foreground">
            {conversations.find((conversation) => conversation.id === activeId)?.subject}
          </p>
          <p className="text-xs text-muted">Réponse garantie sous 24 h ouvrées — fil tracé et rattaché au projet.</p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.map((message, index) => (
            <div
              key={`${message.at}-${index}`}
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                message.from === "me"
                  ? "ml-auto rounded-tr-sm bg-[#1D4ED8] text-white"
                  : "rounded-tl-sm border border-line bg-surface text-foreground"
              }`}
            >
              <p>{message.text}</p>
              <p className={`mt-1 text-[10px] ${message.from === "me" ? "text-white/70" : "text-muted"}`}>
                {message.from === "me" ? "Vous" : "Équipe Webgiverse"} · {message.at}
              </p>
            </div>
          ))}
          {typing ? (
            <div className="flex items-center gap-1.5 px-2">
              <span className="typing-dot inline-block h-2 w-2 rounded-full bg-muted" />
              <span className="typing-dot inline-block h-2 w-2 rounded-full bg-muted" style={{ animationDelay: "0.15s" }} />
              <span className="typing-dot inline-block h-2 w-2 rounded-full bg-muted" style={{ animationDelay: "0.3s" }} />
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        <div className="flex items-center gap-2 border-t border-line px-4 py-3.5">
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendMessage();
            }}
            placeholder="Écrivez votre message..."
            aria-label="Votre message"
            className="h-10 flex-1 rounded-full border border-line bg-surface px-4 text-sm text-foreground placeholder:text-muted focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric-soft"
          />
          <button
            type="button"
            onClick={sendMessage}
            disabled={draft.trim().length === 0}
            aria-label="Envoyer le message"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1D4ED8] text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-50"
          >
            <IconSend className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
