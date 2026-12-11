"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconBell,
  IconCircleCheck,
  IconClock,
  IconMail,
  IconMailOpened,
  IconMessages,
  IconRefresh,
  IconSend,
  IconX,
} from "@tabler/icons-react";
import {
  adminMarkConversationRead,
  adminReplyContact,
  adminSendClientMessage,
  updateContactStatus,
} from "@/app/dashboard/admin-actions";
import { RelanceDialog, type RelanceTarget } from "@/components/dashboard/admin/relance-dialog";
import { cn, formatDateTime, formatShortDate, initials } from "@/lib/utils";

type Tab = "contacts" | "chat";

export interface MessagesData {
  contacts: {
    id: string;
    name: string;
    email: string;
    whatsapp: string | null;
    projectType: string;
    budget: string | null;
    message: string;
    status: string;
    read: boolean;
    createdAt: string;
  }[];
  clients: { id: string; name: string; email: string; company: string | null }[];
  messages: {
    id: string;
    userId: string;
    sender: string;
    body: string;
    read: boolean;
    createdAt: string;
  }[];
}

const CONTACT_STATUSES: { id: string; label: string; classes: string }[] = [
  { id: "NEW", label: "Nouveau", classes: "bg-flame/15 text-flame" },
  { id: "IN_PROGRESS", label: "En cours", classes: "bg-amber-500/15 text-amber-400" },
  { id: "DONE", label: "Traité", classes: "bg-green-500/12 text-green-400" },
];

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none";

/**
 * Boîte de réception unifiée : contacts /contact (statutés + réponse) et
 * chat support avec chaque client (rafraîchissement automatique toutes les
 * 10 secondes quand l'onglet est actif).
 */
export function MessagesView({ data }: { data: MessagesData }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("contacts");
  const [, startTransition] = useTransition();
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [activeClient, setActiveClient] = useState<string | null>(null);
  const [chatDraft, setChatDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [relanceTarget, setRelanceTarget] = useState<RelanceTarget | null>(null);

  const newContacts = data.contacts.filter((c) => c.status === "NEW").length;
  const unreadByClient = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of data.messages) {
      if (m.sender === "CLIENT" && !m.read) counts[m.userId] = (counts[m.userId] ?? 0) + 1;
    }
    return counts;
  }, [data.messages]);

  const conversations = useMemo(() => {
    const groups = data.clients.map((client) => {
      const thread = data.messages.filter((m) => m.userId === client.id);
      const last = thread[0] ?? null;
      return { client, thread, last, unread: unreadByClient[client.id] ?? 0 };
    });
    // Clients avec conversation d'abord (dernier message), puis les autres.
    return groups.sort((a, b) => {
      if (a.last && b.last) return new Date(b.last.createdAt).getTime() - new Date(a.last.createdAt).getTime();
      if (a.last) return -1;
      if (b.last) return 1;
      return 0;
    });
  }, [data.clients, data.messages, unreadByClient]);

  const activeThread = useMemo(() => {
    if (!activeClient) return null;
    return conversations.find((c) => c.client.id === activeClient) ?? null;
  }, [activeClient, conversations]);

  // Chat "temps réel" : rafraîchissement léger toutes les 10 s (onglet actif).
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 10000);
    return () => window.clearInterval(interval);
  }, [router]);

  // Conversation ouverte → marquée comme lue.
  useEffect(() => {
    if (activeClient && (unreadByClient[activeClient] ?? 0) > 0) {
      startTransition(async () => {
        const res = await adminMarkConversationRead({ userId: activeClient });
        if (!res.ok) {
          // Silencieux — le compteur repartira au prochain refresh.
        }
      });
    }
  }, [activeClient, unreadByClient]);

  const setStatus = (contact: MessagesData["contacts"][number], status: string) => {
    startTransition(async () => {
      const res = await updateContactStatus({ id: contact.id, status });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Demande marquée « ${CONTACT_STATUSES.find((s) => s.id === status)?.label} »`);
    });
  };

  const replyContact = async (contact: MessagesData["contacts"][number]) => {
    const body = (replyDrafts[contact.id] ?? "").trim();
    if (!body) {
      toast.error("Écrivez votre réponse avant d'envoyer");
      return;
    }
    setSending(true);
    try {
      const res = await adminReplyContact({ contactId: contact.id, body });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Réponse déposée dans la messagerie de ${res.data.clientEmail}`, {
        description: "Le client la voit immédiatement dans son espace.",
      });
      setReplyDrafts((prev) => ({ ...prev, [contact.id]: "" }));
    } finally {
      setSending(false);
    }
  };

  const sendChat = async () => {
    if (!activeClient) return;
    const body = chatDraft.trim();
    if (!body) return;
    setSending(true);
    try {
      const res = await adminSendClientMessage({ userId: activeClient, body });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setChatDraft("");
      router.refresh();
    } finally {
      setSending(false);
    }
  };

  /** Ouvre la modale de relance professionnelle IA pour une demande de contact. */
  const openContactRelance = (contact: MessagesData["contacts"][number]) => {
    setRelanceTarget({
      kind: "contact",
      id: contact.id,
      name: contact.name,
      email: contact.email,
      whatsapp: contact.whatsapp,
      reference: contact.projectType,
      subject: contact.projectType,
      context: [contact.message, contact.budget ? `Budget annoncé : ${contact.budget}` : null]
        .filter(Boolean)
        .join(" — ")
        .slice(0, 1500),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">Messagerie & Contacts</h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            Demandes de contact et chat support — boîte de réception unifiée.
            {newContacts > 0 && (
              <span className="ml-2 inline-flex items-center rounded-full bg-flame/15 px-2.5 py-0.5 text-xs font-semibold text-flame">
                {newContacts} nouvelle{newContacts > 1 ? "s" : ""} demande{newContacts > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => router.refresh()}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-4 py-2.5 text-sm font-medium text-[var(--db-muted)] transition-colors hover:text-flame"
        >
          <IconRefresh size={15} stroke={1.8} />
          Actualiser
        </button>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab("contacts")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            tab === "contacts"
              ? "bg-flame text-night"
              : "border border-[var(--db-border)] bg-[var(--db-surface)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
          )}
        >
          <IconMail size={15} stroke={1.8} />
          Contacts ({data.contacts.length})
        </button>
        <button
          onClick={() => setTab("chat")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            tab === "chat"
              ? "bg-flame text-night"
              : "border border-[var(--db-border)] bg-[var(--db-surface)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
          )}
        >
          <IconMessages size={15} stroke={1.8} />
          Chat clients
          {Object.keys(unreadByClient).length > 0 && (
            <span className="rounded-full bg-night px-1.5 py-0.5 text-[10px] font-bold text-flame">
              {Object.keys(unreadByClient).length}
            </span>
          )}
        </button>
      </div>

      {/* ---------- Contacts /contact ---------- */}
      {tab === "contacts" && (
        <div className="space-y-4">
          {data.contacts.length === 0 && (
            <p className="rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] px-6 py-10 text-center text-sm text-[var(--db-muted)]">
              Aucun message reçu depuis la page Contact.
            </p>
          )}
          {data.contacts.map((contact) => (
            <div
              key={contact.id}
              className={cn(
                "rounded-2xl border bg-[var(--db-surface)] p-5",
                contact.status === "NEW" ? "border-flame/40" : "border-[var(--db-border)]"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-medium text-[var(--db-text)]">
                    {contact.name}
                    {contact.status === "NEW" && (
                      <span className="rounded-full bg-flame/15 px-2 py-0.5 text-[10px] font-bold uppercase text-flame">
                        Nouveau
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--db-muted)]">
                    {contact.email}
                    {contact.whatsapp ? ` · ${contact.whatsapp}` : ""} · {formatShortDate(contact.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--db-surface-2)] px-3 py-1 text-xs text-[var(--db-muted)]">
                    {contact.projectType}
                  </span>
                  {contact.budget && (
                    <span className="rounded-full bg-[var(--db-surface-2)] px-3 py-1 text-xs text-[var(--db-muted)]">
                      Budget : {contact.budget}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-3 rounded-xl bg-[var(--db-bg)] p-4 text-sm leading-relaxed text-[var(--db-text)]">
                {contact.message}
              </p>

              {/* Statut + actions */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {CONTACT_STATUSES.map((status) => (
                    <button
                      key={status.id}
                      onClick={() => setStatus(contact, status.id)}
                      disabled={contact.status === status.id}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                        contact.status === status.id
                          ? status.classes
                          : "border border-[var(--db-border)] bg-[var(--db-surface)] text-[var(--db-muted)] hover:text-[var(--db-text)] disabled:opacity-80"
                      )}
                    >
                      {status.id === "DONE" && contact.status === status.id && <IconCircleCheck size={12} stroke={2.4} />}
                      {status.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => openContactRelance(contact)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--db-muted)] transition-colors hover:text-flame"
                    title="Relance professionnelle assistée par l'IA Groq"
                  >
                    <IconBell size={12} stroke={2} />
                    Relancer (IA)
                  </button>
                  <a
                    href={`mailto:${contact.email}?subject=${encodeURIComponent(`Re: votre demande ${contact.projectType}`)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-flame hover:underline"
                  >
                    <IconMailOpened size={13} stroke={1.8} />
                    Répondre par e-mail
                  </a>
                </div>
              </div>

              {/* Réponse directe (si compte client lié) */}
              <div className="mt-3 flex items-end gap-2">
                <textarea
                  value={replyDrafts[contact.id] ?? ""}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [contact.id]: e.target.value }))}
                  rows={2}
                  autoComplete="off"
                  placeholder="Répondre directement dans la messagerie du client…"
                  className={cn(inputClass, "flex-1 resize-none")}
                />
                <button
                  onClick={() => void replyContact(contact)}
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-flame px-4 py-2.5 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03] disabled:opacity-60"
                >
                  <IconSend size={13} stroke={2} />
                  Envoyer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Chat clients ---------- */}
      {tab === "chat" && (
        <div className="ds-shadow grid overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] lg:grid-cols-[320px_1fr]">
          {/* Liste des conversations */}
          <div className={cn("border-[var(--db-border)]", activeClient && "hidden lg:block", "border-b lg:border-b-0 lg:border-r")}>
            <div className="border-b border-[var(--db-border)] px-5 py-3.5">
              <p className="text-sm font-semibold text-[var(--db-text)]">Conversations</p>
              <p className="text-[11px] text-[var(--db-muted)]">Rafraîchies automatiquement toutes les 10 s</p>
            </div>
            <div className="max-h-[560px] overflow-y-auto">
              {conversations.map(({ client, last, unread }) => (
                <button
                  key={client.id}
                  onClick={() => setActiveClient(client.id)}
                  className={cn(
                    "flex w-full items-center gap-3 border-b border-[var(--db-border)]/60 px-4 py-3 text-left transition-colors hover:bg-[var(--db-surface-2)]",
                    activeClient === client.id && "bg-[var(--db-surface-2)]"
                  )}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-flame font-display text-[11px] font-bold text-[var(--on-accent)]">
                    {initials(client.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-[var(--db-text)]">{client.name}</span>
                      {unread > 0 && (
                        <span className="shrink-0 rounded-full bg-flame px-1.5 py-0.5 text-[10px] font-bold text-night">
                          {unread}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-[var(--db-muted)]">
                        {last ? last.body.slice(0, 42) : "Aucun message"}
                      </span>
                      {last && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] text-[var(--db-muted)]">
                          <IconClock size={10} stroke={1.8} />
                          {formatShortDate(last.createdAt)}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              ))}
              {conversations.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-[var(--db-muted)]">Aucun client enregistré.</p>
              )}
            </div>
          </div>

          {/* Conversation active */}
          <div className={cn("flex flex-col", !activeClient && "hidden lg:flex")}>
            {activeThread ? (
              <>
                <div className="flex items-center justify-between border-b border-[var(--db-border)] px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--db-text)]">
                      {activeThread.client.name}
                    </p>
                    <p className="truncate text-[11px] text-[var(--db-muted)]">{activeThread.client.email}</p>
                  </div>
                  <button
                    onClick={() => setActiveClient(null)}
                    className="rounded-lg p-1.5 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)] lg:hidden"
                    aria-label="Fermer la conversation"
                  >
                    <IconX size={16} />
                  </button>
                </div>
                <div className="flex max-h-[460px] min-h-[320px] flex-1 flex-col-reverse gap-3 overflow-y-auto p-5">
                  <AnimatePresence initial={false}>
                    {[...activeThread.thread].reverse().map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          message.sender === "ADMIN"
                            ? "self-end rounded-br-md bg-flame text-night"
                            : "self-start rounded-bl-md border border-[var(--db-border)] bg-[var(--db-bg)] text-[var(--db-text)]"
                        )}
                      >
                        <p className="whitespace-pre-wrap">{message.body}</p>
                        <p
                          className={cn(
                            "mt-1 text-[10px]",
                            message.sender === "ADMIN" ? "text-night/70" : "text-[var(--db-muted)]"
                          )}
                        >
                          {message.sender === "ADMIN" ? "Clément Labs" : "Client"} · {formatDateTime(message.createdAt)}
                        </p>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {activeThread.thread.length === 0 && (
                    <p className="m-auto text-sm text-[var(--db-muted)]">
                      Aucun message — démarrez la conversation avec {activeThread.client.name}.
                    </p>
                  )}
                </div>
                <div className="flex items-end gap-2 border-t border-[var(--db-border)] p-4">
                  <textarea
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void sendChat();
                      }
                    }}
                    rows={2}
                    autoComplete="off"
                    placeholder={`Répondre à ${activeThread.client.name}… (Entrée pour envoyer)`}
                    className={cn(inputClass, "flex-1 resize-none")}
                  />
                  <button
                    onClick={() => void sendChat()}
                    disabled={sending || !chatDraft.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-flame px-4 py-2.5 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03] disabled:opacity-60"
                  >
                    <IconSend size={14} stroke={2} />
                    Envoyer
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <IconMessages size={36} stroke={1.4} className="text-[var(--db-muted)]" />
                <p className="mt-3 text-sm text-[var(--db-muted)]">
                  Sélectionnez une conversation pour répondre à un client en direct.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modale de relance professionnelle IA (Groq) */}
      <RelanceDialog target={relanceTarget} onClose={() => setRelanceTarget(null)} />
    </div>
  );
}
