"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconX,
  IconPrinter,
  IconDownload,
  IconReceipt2,
  IconCheck,
  IconClock,
  IconCreditCard,
  IconInfoCircle,
} from "@tabler/icons-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PaymentDialog, type SasPayProduct } from "@/components/payments/payment-dialog";
import { formatShortDate, formatMoney } from "@/lib/utils";

export interface InvoiceData {
  id: string;
  number: string;
  title: string;
  amount: number;
  currency: string;
  status: string;
  dueDate: string | null;
  createdAt: string;
  notes: string | null;
  items: { label: string; qty: number; unitPrice: number }[] | null;
}

interface InvoicesViewProps {
  invoices: InvoiceData[];
  client: { name: string; email: string; company: string | null };
  /** Retour de page hébergée SasPay (?payment=callback) — information seule. */
  paymentCallback?: boolean;
}

/** Vue factures : liste + prévisualisation détaillée + paiement SasPay. */
export function InvoicesView({ invoices, client, paymentCallback = false }: InvoicesViewProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<InvoiceData | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogProduct, setDialogProduct] = useState<SasPayProduct | null>(null);

  const payInvoice = (invoice: InvoiceData) => {
    setDialogProduct({
      kind: "INVOICE",
      invoiceId: invoice.id,
      title: `${invoice.number} — ${invoice.title}`,
      amountLabel: formatMoney(invoice.amount, invoice.currency as "FCFA"),
    });
    setDialogOpen(true);
  };

  const printInvoice = () => {
    window.print();
  };

  const downloadInvoice = (invoice: InvoiceData) => {
    // Téléchargement local de la facture au format HTML imprimable
    const rows = (invoice.items ?? [])
      .map(
        (it) =>
          `<tr><td>${it.label}</td><td style="text-align:center">${it.qty}</td><td style="text-align:right">${formatMoney(it.unitPrice, invoice.currency as "FCFA")}</td><td style="text-align:right">${formatMoney(it.qty * it.unitPrice, invoice.currency as "FCFA")}</td></tr>`
      )
      .join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${invoice.number}</title>
<style>body{font-family:Arial,sans-serif;color:#111;padding:40px;max-width:800px;margin:auto}h1{color:#f97316}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border-bottom:1px solid #ddd;padding:10px}th{text-align:left;background:#fafafa}</style>
</head><body>
<h1>Facture ${invoice.number}</h1>
<p><strong>Clément Labs — Clément Kouton</strong><br/>Abomey-Calavi, Bénin · contact@webgiverse.bj</p>
<p><strong>Client :</strong> ${client.name}${client.company ? ` — ${client.company}` : ""}<br/>${client.email}</p>
<p><strong>Objet :</strong> ${invoice.title}<br/><strong>Émise le :</strong> ${formatShortDate(invoice.createdAt)}${invoice.dueDate ? ` · <strong>Échéance :</strong> ${formatShortDate(invoice.dueDate)}` : ""}</p>
<table><thead><tr><th>Description</th><th style="text-align:center">Qté</th><th style="text-align:right">Prix unitaire</th><th style="text-align:right">Total</th></tr></thead><tbody>${rows}</tbody></table>
<h3 style="text-align:right">Total : ${formatMoney(invoice.amount, invoice.currency as "FCFA")}</h3>
<p style="color:#666">${invoice.notes ?? ""}</p>
</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `facture-${invoice.number}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Retour de page hébergée SasPay : information, jamais de crédit direct */}
      {paymentCallback && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <IconInfoCircle size={20} stroke={1.8} className="mt-0.5 shrink-0 text-amber-500" />
          <div>
            <p className="text-sm font-semibold text-[var(--db-text)]">Retour de paiement SasPay</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--db-muted)]">
              Vous revenez d&apos;une page de paiement. La facture passe en « Payée » dès la confirmation serveur
              (webhook signé SasPay) — généralement en quelques secondes. Actualisez la page si besoin.
            </p>
          </div>
        </div>
      )}

      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--db-text)]">
            Factures & Devis
          </h2>
          <p className="mt-1 text-sm text-[var(--db-muted)]">
            {invoices.length} document{invoices.length > 1 ? "s" : ""} — cliquez pour prévisualiser,
            imprimer ou télécharger.
          </p>
        </div>
      </div>

      {/* Liste */}
      <div className="ds-shadow overflow-hidden rounded-2xl border border-[var(--db-border)] bg-[var(--db-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-[var(--db-border)] text-left text-xs uppercase tracking-wide text-[var(--db-muted)]">
                <th className="px-6 py-3 font-medium">Numéro</th>
                <th className="px-4 py-3 font-medium">Objet</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Montant</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  onClick={() => setSelected(invoice)}
                  className="cursor-pointer border-b border-[var(--db-border)]/60 transition-colors last:border-0 hover:bg-[var(--db-surface-2)]"
                >
                  <td className="px-6 py-3.5 font-mono font-semibold text-flame">{invoice.number}</td>
                  <td className="px-4 py-3.5 text-[var(--db-text)]">{invoice.title}</td>
                  <td className="px-4 py-3.5 text-[var(--db-muted)]">
                    {formatShortDate(invoice.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[var(--db-text)]">
                    {formatMoney(invoice.amount, invoice.currency as "FCFA")}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={invoice.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {invoice.status !== "PAID" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          payInvoice(invoice);
                        }}
                        className="mr-1 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-flame to-honey px-3.5 py-2 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03]"
                        aria-label={`Payer la facture ${invoice.number}`}
                      >
                        <IconCreditCard size={13} stroke={2} />
                        Payer
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadInvoice(invoice);
                      }}
                      className="inline-flex rounded-lg p-2 text-[var(--db-muted)] transition-colors hover:bg-[var(--db-bg)] hover:text-flame"
                      aria-label={`Télécharger ${invoice.number}`}
                    >
                      <IconDownload size={16} stroke={1.8} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {invoices.length === 0 && (
          <div className="flex flex-col items-center py-14 text-center">
            <IconReceipt2 size={34} stroke={1.4} className="text-[var(--db-muted)]" />
            <p className="mt-3 text-sm text-[var(--db-muted)]">Aucune facture pour le moment.</p>
          </div>
        )}
      </div>

      {/* Prévisualisation */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 px-4 py-8"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl"
            >
              {/* Barre d'actions */}
              <div className="no-print flex items-center justify-between bg-[var(--db-surface)] px-5 py-3.5 border-b border-[var(--db-border)]">
                <h3 className="font-display font-semibold text-[var(--db-text)]">
                  Prévisualisation — {selected.number}
                </h3>
                <div className="flex items-center gap-2">
                  {selected.status !== "PAID" && (
                    <button
                      onClick={() => payInvoice(selected)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-flame to-honey px-3 py-2 text-xs font-bold text-night shadow-md shadow-flame/15 transition-transform hover:scale-[1.03]"
                    >
                      <IconCreditCard size={14} stroke={2} />
                      Payer cette facture
                    </button>
                  )}
                  <button
                    onClick={printInvoice}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--db-border)] px-3 py-2 text-xs font-semibold text-[var(--db-text)] transition-colors hover:border-flame/50 hover:text-flame"
                  >
                    <IconPrinter size={14} stroke={1.8} />
                    Imprimer / PDF
                  </button>
                  <button
                    onClick={() => downloadInvoice(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--db-border)] px-3 py-2 text-xs font-semibold text-[var(--db-text)] transition-colors hover:border-flame/50 hover:text-flame"
                  >
                    <IconDownload size={14} stroke={1.8} />
                    Télécharger
                  </button>
                  <button
                    onClick={() => setSelected(null)}
                    className="rounded-lg p-2 text-[var(--db-muted)] hover:bg-[var(--db-surface-2)]"
                    aria-label="Fermer"
                  >
                    <IconX size={18} />
                  </button>
                </div>
              </div>

              {/* Document */}
              <div className="print-area overflow-y-auto bg-white text-black">
                <div className="p-8">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 font-display text-sm font-bold text-black">
                        CK
                      </span>
                      <div>
                        <p className="font-display text-lg font-bold">Clément Labs</p>
                        <p className="text-xs text-neutral-500">Clément Kouton — Abomey-Calavi, Bénin</p>
                        <p className="text-xs text-neutral-500">contact@webgiverse.bj</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-2xl font-bold text-orange-600">
                        {selected.number}
                      </p>
                      <p
                        className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          selected.status === "PAID"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {selected.status === "PAID" ? (
                          <IconCheck size={12} stroke={2.2} />
                        ) : (
                          <IconClock size={12} stroke={2.2} />
                        )}
                        {selected.status === "PAID" ? "Payée" : "En attente"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 grid gap-6 rounded-xl bg-neutral-50 p-5 sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                        Client
                      </p>
                      <p className="mt-1 text-sm font-semibold">{client.name}</p>
                      {client.company && <p className="text-xs text-neutral-600">{client.company}</p>}
                      <p className="text-xs text-neutral-600">{client.email}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                        Émission / Échéance
                      </p>
                      <p className="mt-1 text-sm">{formatShortDate(selected.createdAt)}</p>
                      {selected.dueDate && (
                        <p className="text-xs text-neutral-600">
                          Échéance : {formatShortDate(selected.dueDate)}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="mt-6 font-display text-base font-bold">{selected.title}</p>

                  <table className="mt-4 w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-neutral-200 text-left text-xs uppercase text-neutral-500">
                        <th className="py-2.5">Description</th>
                        <th className="py-2.5 text-center">Qté</th>
                        <th className="py-2.5 text-right">P.U.</th>
                        <th className="py-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selected.items ?? []).map((item, i) => (
                        <tr key={i} className="border-b border-neutral-100">
                          <td className="py-3">{item.label}</td>
                          <td className="py-3 text-center">{item.qty}</td>
                          <td className="py-3 text-right">
                            {formatMoney(item.unitPrice, selected.currency as "FCFA")}
                          </td>
                          <td className="py-3 text-right font-semibold">
                            {formatMoney(item.qty * item.unitPrice, selected.currency as "FCFA")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="mt-6 flex justify-end">
                    <div className="w-full max-w-56 rounded-xl bg-neutral-50 p-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-500">Total</span>
                        <span className="font-display text-lg font-bold text-orange-600">
                          {formatMoney(selected.amount, selected.currency as "FCFA")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selected.notes && (
                    <p className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-600">
                      {selected.notes}
                    </p>
                  )}

                  <p className="mt-8 border-t border-neutral-200 pt-4 text-center text-[11px] text-neutral-400">
                    Clément Labs — Portail client · Merci pour votre confiance · Paiement via SasPay (Mobile
                    Money, carte bancaire, crypto)
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PaymentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        product={dialogProduct}
        onPaid={() => router.refresh()}
      />
    </div>
  );
}
