"use client";

import { useEffect, useState } from "react";
import { IconFileText, IconPrinter, IconX } from "@tabler/icons-react";
import { invoiceStatusMeta } from "@/content/portal";

/* Générateur / aperçu de facture PDF-style en modal.
   Impression réelle via window.print() : la classe .invoice-print est la seule
   visible en impression (règle @media print dans globals.css). */

export type PortalInvoice = {
  id: string;
  label: string;
  amount: string;
  status: "paid" | "pending" | "draft";
  date: string;
  due: string;
};

export function InvoiceModal({ invoice }: { invoice: PortalInvoice }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [open]);

  const meta = invoiceStatusMeta[invoice.status];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-electric transition-colors hover:bg-electric-soft"
      >
        <IconFileText className="h-3.5 w-3.5" />
        Aperçu
      </button>

      {open ? (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Aperçu de la facture ${invoice.id}`}>
          <button
            type="button"
            aria-label="Fermer l'aperçu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy-deep/70"
          />
          <div className="absolute left-1/2 top-1/2 flex max-h-[92vh] w-[min(680px,94vw)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl border border-line bg-background shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 print:hidden">
              <p className="text-sm font-bold text-foreground">Aperçu de facture — {invoice.id}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  <IconPrinter className="h-3.5 w-3.5" />
                  Imprimer / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-foreground"
                >
                  <IconX className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="invoice-print overflow-y-auto px-8 py-7">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div>
                  <p className="font-display text-lg font-bold text-foreground">Webgiverse SARL</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Cotonou, Bénin<br />
                    contact@webgiverse.com<br />
                    RCCM : à compléter lors de l&apos;émission officielle
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-bold tracking-[0.3em] text-electric">FACTURE</p>
                  <p className="mt-1 text-sm font-bold text-foreground">{invoice.id}</p>
                  <p className="text-xs text-muted">Émise le {invoice.date}</p>
                  <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-bold ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-line bg-surface px-4 py-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Facturé à</p>
                <p className="mt-1 text-sm font-bold text-foreground">StageTrack (compte client)</p>
                <p className="text-xs text-muted">Client : KOUTON Clément — référent projet</p>
              </div>

              <table className="mt-6 w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[10px] font-bold uppercase tracking-wider text-muted">
                    <th className="py-2.5">Objet</th>
                    <th className="py-2.5">Échéance</th>
                    <th className="py-2.5 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line">
                    <td className="py-3 font-medium text-foreground">{invoice.label}</td>
                    <td className="py-3 text-muted">{invoice.due}</td>
                    <td className="py-3 text-right font-bold text-foreground">{invoice.amount}</td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="py-3 text-right text-xs font-bold uppercase tracking-wider text-muted">
                      Total
                    </td>
                    <td className="py-3 text-right font-display text-lg font-bold text-electric">{invoice.amount}</td>
                  </tr>
                </tbody>
              </table>

              <p className="mt-6 border-t border-line pt-4 text-[10px] leading-relaxed text-muted">
                Acompte versé déduit du solde, le cas échéant. Paiement par virement bancaire, Mobile Money ou carte
                bancaire (clients internationaux). Facture générée depuis le Portail Client Webgiverse — cet aperçu est
                la version démo de la facture émise officiellement au format PDF.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
