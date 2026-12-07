"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconMail,
  IconQuote,
  IconUsers,
  IconFolder,
  IconPlus,
  IconX,
  IconLoader2,
  IconTrash,
  IconMailOpened,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconBolt,
  IconFileInvoice,
  IconLink,
  IconCopy,
} from "@tabler/icons-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import {
  adminCreateInvoice,
  updateProjectProgress,
  markContactMessageRead,
  adminUpdateCredits,
} from "@/app/dashboard/actions";
import { PLAN_LABELS, formatShortDate, formatMoney, cn } from "@/lib/utils";

type Tab = "messages" | "clients" | "projects" | "quotes" | "invoices";

export interface AdminData {
  contactMessages: {
    id: string;
    name: string;
    email: string;
    whatsapp: string | null;
    projectType: string;
    budget: string | null;
    message: string;
    read: boolean;
    createdAt: string;
  }[];
  clients: {
    id: string;
    name: string;
    email: string;
    company: string | null;
    planType: string | null;
    planStatus: string | null;
    creditsTotal: number;
    creditsUsed: number;
    invoicesCount: number;
    createdAt: string;
  }[];
  projects: {
    id: string;
    clientName: string;
    name: string;
    description: string | null;
    progress: number;
    status: string;
    updatedAt: string;
  }[];
  quotes: {
    id: string;
    name: string;
    email: string;
    plan: string;
    currency: string;
    message: string | null;
    status: string;
    createdAt: string;
  }[];
  invoices: {
    id: string;
    number: string;
    title: string;
    amount: number;
    currency: string;
    status: string;
    clientName: string;
    clientEmail: string;
    createdAt: string;
  }[];
}

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ size?: number; stroke?: number }> }[] = [
  { id: "messages", label: "Messages de contact", icon: IconMail },
  { id: "clients", label: "Clients & Facturation", icon: IconUsers },
  { id: "invoices", label: "Factures & liens SasPay", icon: IconFileInvoice },
  { id: "projects", label: "Avancement projets", icon: IconFolder },
  { id: "quotes", label: "Demandes de devis", icon: IconQuote },
];

/** Modale de création de facture. */
function CreateInvoiceModal({
  open,
  onClose,
  clients,
}: {
  open: boolean;
  onClose: () => void;
  clients: AdminData["clients"];
}) {
  const [userId, setUserId] = useState(clients[0]?.id ?? "");
  const [title, setTitle] = useState("Maintenance & évolution");
  const [currency, setCurrency] = useState("FCFA");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().slice(0, 10);
  });
  const [items, setItems] = useState([
    { label: "Maintenance mensuelle & support prioritaire", qty: 1, unitPrice: 35000 },
  ]);
  const [saving, setSaving] = useState(false);

  const total = items.reduce((sum, it) => sum + (it.qty || 0) * (it.unitPrice || 0), 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminCreateInvoice({
        userId,
        title,
        currency,
        dueDate,
        items: items.map((it) => ({ ...it, qty: Number(it.qty), unitPrice: Number(it.unitPrice) })),
      });
      toast.success(`Facture ${res.number} créée !`, {
        description: "Visible immédiatement dans l'espace client.",
      });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] focus:border-flame/60 focus:outline-none";

  return (
    <AnimatePresence>
      {open && (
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
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--db-border)] px-6 py-4">
              <h3 className="flex items-center gap-2.5 font-display font-semibold text-[var(--db-text)]">
                <IconPlus size={17} stroke={1.8} className="text-flame" />
                Créer une facture
              </h3>
              <button onClick={onClose} className="rounded-lg p-1.5 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]" aria-label="Fermer">
                <IconX size={18} />
              </button>
            </div>

            <form onSubmit={submit} className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Client</label>
                  <select value={userId} onChange={(e) => setUserId(e.target.value)} className={inputClass} required>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Devise</label>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputClass}>
                    <option value="FCFA">FCFA</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Objet</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} required />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--db-text)]">Échéance</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} required />
              </div>

              {/* Lignes */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-[var(--db-text)]">Lignes de facture</label>
                {items.map((item, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={item.label}
                      onChange={(e) =>
                        setItems((prev) => prev.map((it, j) => (j === i ? { ...it, label: e.target.value } : it)))
                      }
                      className={cn(inputClass, "flex-1")}
                      placeholder="Description"
                      required
                    />
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) =>
                        setItems((prev) => prev.map((it, j) => (j === i ? { ...it, qty: Number(e.target.value) } : it)))
                      }
                      className={cn(inputClass, "w-20")}
                      required
                    />
                    <input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        setItems((prev) => prev.map((it, j) => (j === i ? { ...it, unitPrice: Number(e.target.value) } : it)))
                      }
                      className={cn(inputClass, "w-32")}
                      required
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                        className="rounded-lg p-2 text-[var(--db-muted)] hover:text-red-400"
                        aria-label="Supprimer la ligne"
                      >
                        <IconTrash size={16} stroke={1.8} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setItems((prev) => [...prev, { label: "", qty: 1, unitPrice: 0 }])}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-flame hover:underline"
                >
                  <IconPlus size={13} stroke={2} />
                  Ajouter une ligne
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[var(--db-bg)] px-4 py-3">
                <span className="text-sm text-[var(--db-muted)]">Total</span>
                <span className="font-display text-lg font-bold text-flame">
                  {formatMoney(total, currency as "FCFA")}
                </span>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey py-3 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.02] disabled:opacity-60"
              >
                {saving && <IconLoader2 size={16} className="animate-spin" />}
                Créer la facture
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AdminView({ data }: { data: AdminData }) {
  const [tab, setTab] = useState<Tab>("messages");
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [, startTransition] = useTransition();
  const [linkLoading, setLinkLoading] = useState<string | null>(null);

  const unreadCount = data.contactMessages.filter((m) => !m.read).length;

  /** Génère (ou réutilise) un lien de paiement SasPay pour une facture PENDING. */
  const generatePaymentLink = async (invoiceId: string, invoiceNumber: string) => {
    setLinkLoading(invoiceId);
    try {
      const res = await fetch("/api/payments/saspay/payment-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error ?? "Erreur");
      try {
        await navigator.clipboard.writeText(result.checkoutUrl);
        toast.success(`Lien de paiement créé pour ${invoiceNumber} — copié dans le presse-papiers`, {
          description: result.checkoutUrl,
        });
      } catch {
        toast.success(`Lien de paiement créé pour ${invoiceNumber}`, { description: result.checkoutUrl });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur — réessayez");
    } finally {
      setLinkLoading(null);
    }
  };

  const markRead = (id: string) => {
    startTransition(async () => {
      try {
        await markContactMessageRead(id);
        toast.success("Message marqué comme lu");
      } catch {
        toast.error("Erreur");
      }
    });
  };

  const updateProgress = (projectId: string, progress: number) => {
    startTransition(async () => {
      try {
        await updateProjectProgress({ projectId, progress });
        toast.success("Avancement mis à jour — visible dans l'espace client");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const adjustCredits = (userId: string, creditsTotal: number) => {
    startTransition(async () => {
      try {
        await adminUpdateCredits({ userId, creditsTotal });
        toast.success(`Forfait de crédits ajusté à ${creditsTotal.toLocaleString("fr-FR")}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      }
    });
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] focus:border-flame/60 focus:outline-none";

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">
            Administration Clément Labs
          </h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            Messages reçus, clients, facturation et avancement des projets — accessibles au rôle
            ADMIN uniquement.
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center rounded-full bg-flame/15 px-2.5 py-0.5 text-xs font-semibold text-flame">
                {unreadCount} message{unreadCount > 1 ? "s" : ""} non lu{unreadCount > 1 ? "s" : ""}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setInvoiceModal(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame to-honey px-5 py-2.5 text-sm font-semibold text-night shadow-lg shadow-flame/20 transition-transform hover:scale-[1.03]"
        >
          <IconPlus size={15} stroke={2.2} />
          Créer une facture
        </button>
      </div>

      {/* Onglets */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === t.id
                ? "bg-flame text-night"
                : "border border-[var(--db-border)] bg-[var(--db-surface)] text-[var(--db-muted)] hover:text-[var(--db-text)]"
            )}
          >
            <t.icon size={15} stroke={1.8} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Messages de contact */}
      {tab === "messages" && (
        <div className="space-y-4">
          {data.contactMessages.length === 0 && (
            <p className="rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] px-6 py-10 text-center text-sm text-[var(--db-muted)]">
              Aucun message reçu depuis la page Contact.
            </p>
          )}
          {data.contactMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "rounded-2xl border bg-[var(--db-surface)] p-5",
                msg.read ? "border-[var(--db-border)]" : "border-flame/40"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-medium text-[var(--db-text)]">
                    {msg.name}
                    {!msg.read && (
                      <span className="rounded-full bg-flame/15 px-2 py-0.5 text-[10px] font-bold uppercase text-flame">
                        Nouveau
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--db-muted)]">
                    {msg.email}
                    {msg.whatsapp ? ` · ${msg.whatsapp}` : ""} · {formatShortDate(msg.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--db-surface-2)] px-3 py-1 text-xs text-[var(--db-muted)]">
                    {msg.projectType}
                  </span>
                  {msg.budget && (
                    <span className="rounded-full bg-[var(--db-surface-2)] px-3 py-1 text-xs text-[var(--db-muted)]">
                      Budget : {msg.budget}
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-3 rounded-xl bg-[var(--db-bg)] p-4 text-sm leading-relaxed text-[var(--db-text)]">
                {msg.message}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <a
                  href={`mailto:${msg.email}?subject=Re: votre demande ${msg.projectType}`}
                  className="text-xs font-semibold text-flame hover:underline"
                >
                  Répondre par e-mail →
                </a>
                {!msg.read && (
                  <button
                    onClick={() => markRead(msg.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--db-muted)] hover:text-[var(--db-text)]"
                  >
                    <IconMailOpened size={14} stroke={1.8} />
                    Marquer comme lu
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clients */}
      {tab === "clients" && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.clients.map((client) => (
            <div key={client.id} className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-[var(--db-text)]">{client.name}</p>
                  <p className="text-xs text-[var(--db-muted)]">{client.email}</p>
                  {client.company && (
                    <p className="mt-0.5 text-xs text-[var(--db-muted)]">{client.company}</p>
                  )}
                </div>
                {client.planStatus && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
                      client.planStatus === "active"
                        ? "bg-green-500/12 text-green-400"
                        : client.planStatus === "pending_payment"
                          ? "bg-amber-500/12 text-amber-400"
                          : "bg-zinc-500/12 text-zinc-400"
                    )}
                  >
                    {client.planStatus === "active" ? "Actif" : client.planStatus === "pending_payment" ? "Paiement en attente" : client.planStatus}
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">
                    {client.planType ? (PLAN_LABELS[client.planType] ?? client.planType).split(" ").slice(0, 2).join(" ") : "—"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Plan</p>
                </div>
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">
                    {(client.creditsTotal - client.creditsUsed).toLocaleString("fr-FR")}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Crédits restants</p>
                </div>
                <div className="rounded-xl bg-[var(--db-bg)] p-3">
                  <p className="font-display text-sm font-bold text-[var(--db-text)]">
                    {client.invoicesCount}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[var(--db-muted)]">Factures</p>
                </div>
              </div>

              {/* Ajustement des crédits */}
              <div className="mt-4 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step={1000}
                  placeholder="Nouveau total crédits"
                  className={cn(inputClass, "flex-1")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const value = Number((e.target as HTMLInputElement).value);
                      if (value > 0) adjustCredits(client.id, value);
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                    const value = Number(input.value);
                    if (value > 0) adjustCredits(client.id, value);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--db-surface-2)] px-3.5 py-2.5 text-xs font-semibold text-[var(--db-text)] transition-colors hover:text-flame"
                >
                  <IconBolt size={13} stroke={2} />
                  Ajuster
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Projets */}
      {tab === "projects" && (
        <div className="space-y-4">
          {data.projects.map((project) => (
            <div key={project.id} className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-[var(--db-text)]">{project.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--db-muted)]">
                    Client : {project.clientName} · MAJ {formatShortDate(project.updatedAt)}
                  </p>
                </div>
                <StatusBadge status={project.status} />
              </div>
              {project.description && (
                <p className="mt-2 text-sm text-[var(--db-muted)]">{project.description}</p>
              )}
              <div className="mt-4 flex items-center gap-4">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  defaultValue={project.progress}
                  onChange={(e) => updateProgress(project.id, Number(e.target.value))}
                  className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--db-bg)] accent-[#f97316]"
                />
                <span className="w-14 text-right font-display text-sm font-bold text-flame">
                  {project.progress} %
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Devis */}
      {tab === "quotes" && (
        <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                  <th className="px-6 py-3 font-medium">Demandeur</th>
                  <th className="px-4 py-3 font-medium">Pack</th>
                  <th className="px-4 py-3 font-medium">Devise</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody>
                {data.quotes.map((quote) => (
                  <tr key={quote.id} className="border-b border-[var(--db-border)]/60 last:border-0 hover:bg-[var(--db-surface-2)]">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[var(--db-text)]">{quote.name}</p>
                      <p className="text-xs text-[var(--db-muted)]">{quote.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--db-text)]">
                      {PLAN_LABELS[quote.plan] ?? quote.plan}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--db-muted)]">{quote.currency}</td>
                    <td className="px-4 py-3.5 text-[var(--db-muted)]">{formatShortDate(quote.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[var(--db-surface-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--db-muted)]">
                        {quote.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.quotes.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">
                Aucune demande de devis pour le moment.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Factures & liens de paiement SasPay (scénario 3) */}
      {tab === "invoices" && (
        <div className="space-y-4">
          <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5">
            <p className="text-sm text-[var(--db-muted)]">
              Générez un <strong className="text-[var(--db-text)]">lien de paiement SasPay</strong> (page hébergée
              multi-moyens : Mobile Money, carte, crypto) pour une facture en attente. Le client paie le lien, le
              webhook signé fait passer la facture en <strong className="text-[var(--db-text)]">PAID</strong> —
              jamais la simple redirection du navigateur.
            </p>
          </div>
          <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                    <th className="px-6 py-3 font-medium">Numéro</th>
                    <th className="px-4 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Objet</th>
                    <th className="px-4 py-3 font-medium">Montant</th>
                    <th className="px-4 py-3 font-medium">Statut</th>
                    <th className="px-4 py-3 font-medium text-right">Lien de paiement</th>
                  </tr>
                </thead>
                <tbody>
                  {data.invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-[var(--db-border)]/60 last:border-0 hover:bg-[var(--db-surface-2)]">
                      <td className="px-6 py-3.5 font-mono font-semibold text-flame">{invoice.number}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--db-text)]">{invoice.clientName}</p>
                        <p className="text-xs text-[var(--db-muted)]">{invoice.clientEmail}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--db-text)]">{invoice.title}</td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--db-text)]">
                        {formatMoney(invoice.amount, invoice.currency as "FCFA")}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={invoice.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {invoice.status === "PENDING" ? (
                          <button
                            onClick={() => void generatePaymentLink(invoice.id, invoice.number)}
                            disabled={linkLoading !== null}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-flame to-honey px-4 py-2 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03] disabled:opacity-60 disabled:hover:scale-100"
                          >
                            {linkLoading === invoice.id ? (
                              <IconLoader2 size={13} className="animate-spin" />
                            ) : (
                              <IconLink size={13} stroke={2} />
                            )}
                            Générer le lien
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--db-muted)]">
                            <IconCopy size={13} stroke={1.8} className="opacity-40" />
                            Déjà réglée
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.invoices.length === 0 && (
                <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">
                  Aucune facture enregistrée.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <CreateInvoiceModal
        open={invoiceModal}
        onClose={() => setInvoiceModal(false)}
        clients={data.clients}
      />

      {/* Afficher/masquer les e-mails complets (petit confort) */}
      <div className="flex items-center justify-end gap-2 text-[11px] text-[var(--db-muted)]">
        <button
          onClick={() =>
            setRevealed((prev) => {
              const allShown = Object.values(prev).every(Boolean);
              const next: Record<string, boolean> = {};
              for (const m of data.contactMessages) next[m.id] = !allShown;
              return next;
            })
          }
          className="inline-flex items-center gap-1.5 hover:text-flame"
        >
          {Object.values(revealed).some(Boolean) ? <IconEyeOff size={13} /> : <IconEye size={13} />}
          Confidentialité des e-mails
        </button>
        <IconCheck size={12} className="opacity-0" />
      </div>
    </div>
  );
}
