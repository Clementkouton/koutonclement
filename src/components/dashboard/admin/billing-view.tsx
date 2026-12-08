"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  IconBell,
  IconCheck,
  IconCopy,
  IconCreditCard,
  IconFileInvoice,
  IconLink,
  IconLoader2,
  IconPlus,
  IconQuote,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import {
  adminCreateInvoice,
  convertQuoteToInvoice,
} from "@/app/dashboard/actions";
import { adminSendClientMessage } from "@/app/dashboard/admin-actions";
import { PLAN_LABELS, cn, formatMoney, formatShortDate } from "@/lib/utils";

type Tab = "quotes" | "invoices" | "transactions";

const TABS: { id: Tab; label: string; icon: typeof IconQuote }[] = [
  { id: "quotes", label: "Devis reçus", icon: IconQuote },
  { id: "invoices", label: "Factures & liens SasPay", icon: IconFileInvoice },
  { id: "transactions", label: "Transactions", icon: IconCreditCard },
];

export interface BillingData {
  quotes: {
    id: string;
    reference: string | null;
    name: string;
    company: string | null;
    email: string;
    whatsapp: string | null;
    plan: string | null;
    poles: { id: string; label: string; base: number }[] | null;
    options: { id: string; label: string; price: number }[] | null;
    urgency: string | null;
    estMin: number | null;
    estMax: number | null;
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
    dueDate: string | null;
    clientName: string;
    clientEmail: string;
    createdAt: string;
  }[];
  transactions: {
    id: string;
    reference: string;
    saspayReference: string | null;
    kind: string;
    flow: string;
    network: string | null;
    amount: number;
    currency: string;
    status: string;
    clientName: string;
    createdAt: string;
  }[];
  clients: { id: string; name: string; email: string }[];
}

const inputClass =
  "w-full rounded-xl border border-[var(--db-border)] bg-[var(--db-bg)] px-3.5 py-2.5 text-sm text-[var(--db-text)] focus:border-flame/60 focus:outline-none";

/** Modale de création de facture manuelle (pattern facturation SasPay). */
function CreateInvoiceModal({
  open,
  onClose,
  clients,
}: {
  open: boolean;
  onClose: () => void;
  clients: BillingData["clients"];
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
        description: "Générez le lien SasPay depuis l'onglet Factures.",
      });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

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
            className="max-h-full w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] shadow-2xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-[var(--db-border)] bg-[var(--db-surface)] px-6 py-4">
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
                disabled={saving || clients.length === 0}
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

/**
 * Devis & Facturation SasPay : devis du simulateur /devis (conversion en
 * 1 clic + relances), factures avec liens de paiement hébergés, transactions
 * Mobile Money / carte.
 */
export function BillingView({ data }: { data: BillingData }) {
  const [tab, setTab] = useState<Tab>("quotes");
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [, startTransition] = useTransition();
  const [linkLoading, setLinkLoading] = useState<string | null>(null);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [remindingId, setRemindingId] = useState<string | null>(null);

  const pendingQuotes = data.quotes.filter((q) => q.status === "NEW").length;
  const pendingInvoices = data.invoices.filter((i) => i.status === "PENDING").length;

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

  const convertQuote = async (quote: BillingData["quotes"][number]) => {
    setConvertingId(quote.id);
    try {
      const res = await convertQuoteToInvoice({ quoteId: quote.id });
      toast.success(`Facture ${res.number} créée pour le devis ${quote.reference ?? "sur mesure"} !`, {
        description: res.clientCreated
          ? `Compte client créé automatiquement pour ${res.clientEmail} — générez le lien SasPay dans l'onglet Factures.`
          : `Facture liée au client ${res.clientEmail} — générez le lien SasPay dans l'onglet Factures.`,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de conversion");
    } finally {
      setConvertingId(null);
    }
  };

  /** Relance : message dans la messagerie client si compte lié, sinon e-mail. */
  const remindQuote = async (quote: BillingData["quotes"][number]) => {
    setRemindingId(quote.id);
    const client = data.clients.find((c) => c.email === quote.email.toLowerCase().trim());
    try {
      if (client) {
        await adminSendClientMessage({
          userId: client.id,
          body: `Bonjour ${quote.name} ! Relance concernant votre demande de devis ${quote.reference ?? "sur mesure"} (${formatShortDate(quote.createdAt)}). Souhaitez-vous que nous finalisions le devis officiel ? Répondez ici ou sur WhatsApp.`,
        });
        toast.success("Relance envoyée dans la messagerie du client");
      } else {
        window.location.href = `mailto:${quote.email}?subject=${encodeURIComponent(
          `Relance — votre demande de devis ${quote.reference ?? ""}`
        ).replace(/%20/g, "%20")}`;
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de relance");
    } finally {
      setRemindingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">Devis & Facturation SasPay</h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            Conversion en 1 clic, liens de paiement hébergés et suivi des encaissements.
            {pendingQuotes > 0 && (
              <span className="ml-2 inline-flex items-center rounded-full bg-flame/15 px-2.5 py-0.5 text-xs font-semibold text-flame">
                {pendingQuotes} devis à traiter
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

      {/* ---------- Devis reçus ---------- */}
      {tab === "quotes" && (
        <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
          <div className="border-b border-[var(--db-border)] px-6 py-4 text-sm text-[var(--db-muted)]">
            Les demandes du <strong className="text-[var(--db-text)]">simulateur /devis</strong> portent une
            référence <span className="font-mono text-flame">DEV-…</span> avec l&apos;estimation recalculée côté
            serveur. «&nbsp;Convertir en facture&nbsp;» crée (ou réutilise) le compte client et génère une facture
            PENDING payable via <strong className="text-[var(--db-text)]">SasPay</strong>.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                  <th className="px-6 py-3 font-medium">Référence</th>
                  <th className="px-4 py-3 font-medium">Demandeur</th>
                  <th className="px-4 py-3 font-medium">Configuration</th>
                  <th className="px-4 py-3 font-medium">Estimation</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.quotes.map((quote) => {
                  const converted = quote.status === "CONVERTED";
                  return (
                    <tr key={quote.id} className="border-b border-[var(--db-border)]/60 last:border-0 hover:bg-[var(--db-surface-2)]">
                      <td className="px-6 py-3.5">
                        {quote.reference ? (
                          <p className="font-mono font-semibold text-flame">{quote.reference}</p>
                        ) : (
                          <p className="text-xs text-[var(--db-muted)]">—</p>
                        )}
                        <p className="mt-0.5 text-[10px] uppercase tracking-wide text-[var(--db-muted)]">
                          {quote.reference ? "Simulateur /devis" : "Formulaire pack"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--db-text)]">{quote.name}</p>
                        <p className="text-xs text-[var(--db-muted)]">{quote.email}</p>
                        <p className="text-xs text-[var(--db-muted)]">
                          {quote.company ? `${quote.company} · ` : ""}
                          {quote.whatsapp ?? ""}
                        </p>
                      </td>
                      <td className="max-w-[280px] px-4 py-3.5">
                        {quote.poles && quote.poles.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {quote.poles.map((p) => (
                              <span key={p.id} className="rounded-full bg-flame/12 px-2.5 py-0.5 text-[11px] font-medium text-flame">
                                {p.label}
                              </span>
                            ))}
                            {quote.options && quote.options.length > 0 && (
                              <span className="rounded-full bg-[var(--db-surface-2)] px-2.5 py-0.5 text-[11px] text-[var(--db-muted)]">
                                +{quote.options.length} option{quote.options.length > 1 ? "s" : ""}
                              </span>
                            )}
                            {quote.urgency && quote.urgency !== "standard" && (
                              <span className="rounded-full bg-[var(--db-surface-2)] px-2.5 py-0.5 text-[11px] text-[var(--db-muted)]">
                                {quote.urgency === "urgent" ? "Urgent +35 %" : "Accéléré +20 %"}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[var(--db-text)]">
                            {PLAN_LABELS[quote.plan ?? ""] ?? quote.plan ?? "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {quote.estMin != null && quote.estMax != null ? (
                          <p className="font-semibold text-[var(--db-text)]">
                            {formatMoney(quote.estMin, quote.currency as "FCFA")} –{" "}
                            {formatMoney(quote.estMax, quote.currency as "FCFA")}
                          </p>
                        ) : (
                          <span className="text-xs text-[var(--db-muted)]">Sur devis</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--db-muted)]">{formatShortDate(quote.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                            quote.status === "CONVERTED"
                              ? "bg-green-500/12 text-green-400"
                              : quote.status === "NEW"
                                ? "bg-flame/15 text-flame"
                                : "bg-[var(--db-surface-2)] text-[var(--db-muted)]"
                          )}
                        >
                          {quote.status === "NEW" ? "Nouveau" : quote.status === "CONVERTED" ? "Convertie" : quote.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {!converted && (
                            <>
                              <button
                                onClick={() => void remindQuote(quote)}
                                disabled={remindingId !== null}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--db-border)] bg-[var(--db-surface)] px-3 py-2 text-xs font-semibold text-[var(--db-muted)] transition-colors hover:text-flame disabled:opacity-60"
                                title="Relancer le prospect"
                              >
                                {remindingId === quote.id ? <IconLoader2 size={12} className="animate-spin" /> : <IconBell size={12} stroke={2} />}
                                Relancer
                              </button>
                              <button
                                onClick={() => void convertQuote(quote)}
                                disabled={convertingId !== null}
                                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-flame to-honey px-4 py-2 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03] disabled:opacity-60 disabled:hover:scale-100"
                              >
                                {convertingId === quote.id ? (
                                  <IconLoader2 size={13} className="animate-spin" />
                                ) : (
                                  <IconFileInvoice size={13} stroke={2} />
                                )}
                                Convertir en facture
                              </button>
                            </>
                          )}
                          {converted && (
                            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--db-muted)]">
                              <IconCheck size={13} stroke={2.2} className="text-green-400" />
                              Facture créée
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {data.quotes.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">Aucune demande de devis pour le moment.</p>
            )}
          </div>
        </div>
      )}

      {/* ---------- Factures & liens SasPay ---------- */}
      {tab === "invoices" && (
        <div className="space-y-4">
          <div className="ds-shadow rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)] p-5">
            <p className="text-sm text-[var(--db-muted)]">
              Générez un <strong className="text-[var(--db-text)]">lien de paiement SasPay</strong> (page hébergée
              multi-moyens : Mobile Money, carte, crypto) pour une facture en attente — {pendingInvoices} en attente.
              Le client paie le lien, le webhook signé fait passer la facture en{" "}
              <strong className="text-[var(--db-text)]">PAID</strong> — jamais la simple redirection du navigateur.
            </p>
          </div>
          <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                    <th className="px-6 py-3 font-medium">Numéro</th>
                    <th className="px-4 py-3 font-medium">Client</th>
                    <th className="px-4 py-3 font-medium">Objet</th>
                    <th className="px-4 py-3 font-medium">Montant</th>
                    <th className="px-4 py-3 font-medium">Échéance</th>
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
                      <td className="px-4 py-3.5 text-[var(--db-muted)]">
                        {invoice.dueDate ? formatShortDate(invoice.dueDate) : "—"}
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
                <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">Aucune facture enregistrée.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------- Transactions SasPay ---------- */}
      {tab === "transactions" && (
        <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
          <div className="border-b border-[var(--db-border)] px-6 py-4 text-sm text-[var(--db-muted)]">
            Dernières transactions SasPay — Mobile Money (SOFTPAY), carte / crypto (CHECKOUT), plans et crédits IA.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                  <th className="px-6 py-3 font-medium">Référence</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Moyen</th>
                  <th className="px-4 py-3 font-medium">Montant</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.transactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-[var(--db-border)]/60 last:border-0 hover:bg-[var(--db-surface-2)]">
                    <td className="px-6 py-3.5">
                      <p className="font-mono text-xs font-semibold text-[var(--db-text)]">{tx.reference}</p>
                      {tx.saspayReference && (
                        <p className="mt-0.5 font-mono text-[10px] text-[var(--db-muted)]">SasPay : {tx.saspayReference}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--db-text)]">{tx.clientName}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[var(--db-surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--db-text)]">
                        {tx.kind === "PLAN" ? "Pack" : tx.kind === "CREDITS" ? "Crédits IA" : "Facture"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--db-muted)]">
                      {tx.flow === "CHECKOUT" ? "Carte / crypto" : `Mobile Money${tx.network ? ` — ${tx.network}` : ""}`}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[var(--db-text)]">
                      {formatMoney(tx.amount, tx.currency === "XOF" ? "FCFA" : (tx.currency as "FCFA"))}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-4 py-3.5 text-[var(--db-muted)]">{formatShortDate(tx.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.transactions.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-[var(--db-muted)]">Aucune transaction enregistrée.</p>
            )}
          </div>
        </div>
      )}

      <CreateInvoiceModal open={invoiceModal} onClose={() => setInvoiceModal(false)} clients={data.clients} />
    </div>
  );
}
