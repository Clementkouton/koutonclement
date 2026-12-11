"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconArrowRight,
  IconBrandWhatsapp,
  IconCheck,
  IconLoader2,
  IconMail,
  IconMessageCircle,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { sendRelance } from "@/app/dashboard/admin-actions";
import { cn } from "@/lib/utils";

// ============================================================
// RelanceDialog — Modale de relance professionnelle assistée par
// l'IA Groq : destinataire pré-rempli et éditable, canal de relance
// (WhatsApp / e-mail / espace client), ton du message, rédaction
// IA en un clic, envoi tracé dans AuditLog.
// ============================================================

export interface RelanceTarget {
  kind: "quote" | "contact";
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  /** Référence DEV-… ou type de projet. */
  reference: string;
  /** Objet : configuration du devis ou intitulé du projet. */
  subject: string;
  /** Message laissé par le prospect (contexte IA). */
  context: string;
}

type Channel = "WHATSAPP" | "EMAIL" | "CLIENT_SPACE";
type Tone = "cordial" | "urgent" | "commercial";

const CHANNELS: { id: Channel; label: string; icon: typeof IconBrandWhatsapp }[] = [
  { id: "CLIENT_SPACE", label: "Message Espace Client", icon: IconMessageCircle },
  { id: "WHATSAPP", label: "WhatsApp Direct", icon: IconBrandWhatsapp },
  { id: "EMAIL", label: "Email Professionnel", icon: IconMail },
];

const TONES: { id: Tone; label: string; hint: string }[] = [
  { id: "cordial", label: "Cordial & Conseil", hint: "Chaleureux, orienté aide" },
  { id: "urgent", label: "Urgent / Disponibilité limitée", hint: "Planning qui se remplit" },
  { id: "commercial", label: "Offre commerciale", hint: "Valeur & prochaine étape" },
];

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] placeholder:text-[var(--db-muted)] focus:border-flame/60 focus:outline-none";

export function RelanceDialog({
  target,
  onClose,
}: {
  target: RelanceTarget | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [channel, setChannel] = useState<Channel>("CLIENT_SPACE");
  const [tone, setTone] = useState<Tone>("cordial");
  const [message, setMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentChannel, setSentChannel] = useState<Channel | null>(null);

  // Pré-remplissage à chaque ouverture.
  useEffect(() => {
    if (target) {
      setName(target.name);
      setEmail(target.email);
      setWhatsapp(target.whatsapp ?? "");
      setMessage("");
      setSentChannel(null);
      setChannel("CLIENT_SPACE");
      setTone("cordial");
    }
  }, [target]);

  if (!target) return null;

  const draftAI = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "relance",
          name,
          email,
          whatsapp,
          reference: target.reference,
          subject: target.subject,
          context: target.context,
          tone,
          channel,
        }),
      });
      const result = (await res.json()) as { message?: string; error?: string };
      if (!res.ok || !result.message) {
        throw new Error(result.error ?? "Assistant IA indisponible");
      }
      setMessage(result.message);
      toast.success("Message rédigé par l'IA Groq — relisez et ajustez si besoin.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de l'assistant IA");
    } finally {
      setGenerating(false);
    }
  };

  const send = async (targetChannel: Channel) => {
    const body = message.trim();
    if (!body) {
      toast.error("Rédigez ou générez le message avant l'envoi");
      return;
    }
    setSending(true);
    try {
      const res = await sendRelance({
        channel: targetChannel,
        quoteId: target.kind === "quote" ? target.id : undefined,
        contactId: target.kind === "contact" ? target.id : undefined,
        message: body,
        tone,
        whatsappOverride: whatsapp || undefined,
        emailOverride: email || undefined,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      setSentChannel(targetChannel);
      toast.success(
        targetChannel === "CLIENT_SPACE"
          ? `Relance déposée dans l'espace client${res.data.clientCreated ? " — compte client créé automatiquement" : ""}`
          : targetChannel === "WHATSAPP"
            ? "Relance WhatsApp ouverte — enregistrement effectué dans les logs"
            : "Client e-mail ouvert — enregistrement effectué dans les logs",
      );

      if (targetChannel === "WHATSAPP" && res.data.waUrl) {
        window.open(res.data.waUrl, "_blank", "noopener,noreferrer");
      } else if (targetChannel === "EMAIL" && res.data.mailUrl) {
        window.location.href = res.data.mailUrl;
      }

      router.refresh();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur d'envoi de la relance");
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 px-4 py-8"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] shadow-2xl"
        >
          {/* En-tête */}
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--db-border)] bg-[var(--db-surface)] px-6 py-4">
            <div>
              <h3 className="flex items-center gap-2.5 font-display font-semibold text-[var(--db-text)]">
                <IconSparkles size={17} stroke={1.8} className="text-flame" />
                Relance professionnelle
              </h3>
              <p className="mt-0.5 text-xs text-[var(--db-muted)]">
                {target.kind === "quote" ? "Devis" : "Contact"} {target.reference} · assistée par l&apos;IA Groq
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]"
              aria-label="Fermer"
            >
              <IconX size={18} />
            </button>
          </div>

          <div className="space-y-5 p-6">
            {/* Destinataire (pré-rempli, éditable) */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Destinataire</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Numéro WhatsApp</label>
                <input
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+229 …"
                  autoComplete="off"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Référence & objet */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Référence</label>
                <input autoComplete="off" value={target.reference} readOnly className={cn(inputClass, "opacity-70")} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Objet de la demande</label>
                <input autoComplete="off" value={target.subject} readOnly className={cn(inputClass, "opacity-70")} />
              </div>
            </div>

            {/* Canal */}
            <div>
              <label className="mb-2 block text-xs font-medium text-[var(--db-text)]">Canal de relance</label>
              <div className="grid gap-2 sm:grid-cols-3">
                {CHANNELS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setChannel(c.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors",
                      channel === c.id
                        ? "border-flame/60 bg-flame/10 text-flame"
                        : "border-[var(--db-border)] bg-[var(--db-bg)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
                    )}
                  >
                    <c.icon size={15} stroke={1.8} />
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ton */}
            <div>
              <label className="mb-2 block text-xs font-medium text-[var(--db-text)]">Ton du message</label>
              <div className="grid gap-2 sm:grid-cols-3">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id)}
                    className={cn(
                      "rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                      tone === t.id
                        ? "border-flame/60 bg-flame/10"
                        : "border-[var(--db-border)] bg-[var(--db-bg)] hover:border-flame/30"
                    )}
                  >
                    <span
                      className={cn(
                        "block text-xs font-semibold",
                        tone === t.id ? "text-flame" : "text-[var(--db-text)]"
                      )}
                    >
                      {t.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-[var(--db-muted)]">{t.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[var(--db-text)]">Message de relance</label>
                <button
                  type="button"
                  onClick={() => void draftAI()}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 rounded-full bg-flame px-3.5 py-1.5 text-[11px] font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03] disabled:opacity-60"
                >
                  {generating ? <IconLoader2 size={12} className="animate-spin" /> : <IconSparkles size={12} stroke={2.2} />}
                  {message ? "Optimiser avec l'IA (Groq)" : "Rédiger avec l'IA (Groq)"}
                </button>
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={8}
                autoComplete="off"
                placeholder="Rédigez votre relance ou laissez l'IA Groq la générer selon le ton et le canal choisis…"
                className={cn(inputClass, "resize-y leading-relaxed")}
              />
              <p className="mt-1.5 text-[11px] text-[var(--db-muted)]">
                {message.trim().length} caractères — l&apos;IA adapte le message au prospect, au canal et au ton choisis.
              </p>
            </div>

            {/* Actions d'envoi */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--db-border)] pt-4">
              <button
                onClick={() => void send("CLIENT_SPACE")}
                disabled={sending || !message.trim()}
                className="inline-flex items-center gap-1.5 rounded-full bg-flame px-5 py-2.5 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03] disabled:opacity-60"
              >
                {sending ? <IconLoader2 size={13} className="animate-spin" /> : <IconCheck size={13} stroke={2.4} />}
                Envoyer dans l&apos;espace client
              </button>
              <button
                onClick={() => void send("WHATSAPP")}
                disabled={sending || !message.trim()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--db-text)] transition-colors hover:text-flame disabled:opacity-60"
              >
                <IconBrandWhatsapp size={14} stroke={1.8} />
                Ouvrir dans WhatsApp
              </button>
              <button
                onClick={() => void send("EMAIL")}
                disabled={sending || !message.trim()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--db-text)] transition-colors hover:text-flame disabled:opacity-60"
              >
                <IconMail size={14} stroke={1.8} />
                Envoyer par e-mail
                <IconArrowRight size={12} stroke={2} />
              </button>
              {sentChannel && (
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-green-400">
                  <IconCheck size={13} stroke={2.4} />
                  Relance enregistrée
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
