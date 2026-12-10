import type { Metadata } from "next";
import { portalDemo, invoiceStatusMeta } from "@/content/portal";
import { InvoiceModal } from "@/components/portal/InvoiceModal";
import { IconFileText, IconCreditCard } from "@tabler/icons-react";

export const metadata: Metadata = {
  title: "Factures — Espace Client",
  robots: { index: false, follow: false },
};

export default function PortalInvoicesPage() {
  const paid = portalDemo.invoices.filter((invoice) => invoice.status === "paid");
  const pending = portalDemo.invoices.filter((invoice) => invoice.status === "pending");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Factures</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
          Facturation et paiements
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Factures émises par itération (facturation à la phase, jamais à l&apos;heure surprise) et forfait de
          maintenance mensuel. Échéance standard : 15 jours.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-background p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Payées cette phase</p>
          <p className="mt-2 font-display text-2xl font-bold text-foreground">1 200 000 FCFA</p>
          <p className="mt-1 text-xs text-muted">{paid.length} factures réglées</p>
        </div>
        <div className="rounded-2xl border border-line bg-background p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">En attente</p>
          <p className="mt-2 font-display text-2xl font-bold text-warning">600 000 FCFA</p>
          <p className="mt-1 text-xs text-muted">Échéance sous 15 jours</p>
        </div>
        <div className="rounded-2xl border border-line bg-background p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Crédit d&apos;accompagnement</p>
          <p className="mt-2 font-display text-2xl font-bold text-foreground">
            {portalDemo.credits.value} <span className="text-sm text-muted">/ {portalDemo.credits.total}</span>
          </p>
          <p className="mt-1 text-xs leading-snug text-muted">{portalDemo.credits.detail}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-background">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[10px] font-bold uppercase tracking-wider text-muted">
                <th className="px-5 py-3">Facture</th>
                <th className="px-3 py-3">Objet</th>
                <th className="px-3 py-3">Montant</th>
                <th className="px-3 py-3">Statut</th>
                <th className="px-5 py-3">Détail</th>
                <th className="px-5 py-3">Aperçu</th>
              </tr>
            </thead>
            <tbody>
              {portalDemo.invoices.map((invoice) => {
                const meta = invoiceStatusMeta[invoice.status];
                return (
                  <tr key={invoice.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                        <IconFileText className="h-4 w-4 text-muted" />
                        {invoice.id}
                      </span>
                      <p className="mt-0.5 text-xs text-muted">Émise le {invoice.date}</p>
                    </td>
                    <td className="px-3 py-3.5 text-muted">{invoice.label}</td>
                    <td className="px-3 py-3.5 font-bold text-foreground">{invoice.amount}</td>
                    <td className="px-3 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${meta.className}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted">{invoice.due}</td>
                    <td className="px-5 py-3.5">
                      <InvoiceModal invoice={invoice} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-muted">
          Cliquez sur « Aperçu » pour ouvrir la facture en format PDF-style, imprimable ou enregistrable en PDF.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-soft text-electric">
          <IconCreditCard className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-foreground">Moyens de paiement acceptés</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Virement bancaire (FCFA ou EUR / USD), Mobile Money (MTN, Moov) pour les montants locaux, et carte
            bancaire via Stripe pour les clients internationaux. Le reçu correspondant est déposé automatiquement dans
            cet espace après règlement.
          </p>
        </div>
      </div>
    </div>
  );
}
