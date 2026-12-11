import { db } from "@/lib/db";
import { requirePageRole } from "@/lib/rbac-server";
import { BillingView } from "@/components/dashboard/admin/billing-view";

/**
 * Devis & Facturation SasPay : demandes du simulateur /devis avec conversion
 * en 1 clic, factures avec liens de paiement, transactions Mobile Money /
 * carte et relances. Réservé à la capacité finance (SUPER_ADMIN, ADMIN, MANAGER).
 */
export default async function AdminBillingPage() {
  await requirePageRole("finance");

  const [quotes, invoices, transactions, clients] = await Promise.all([
    db.quoteRequest.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
    db.invoice.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: { user: { select: { name: true, email: true } } },
    }),
    db.transaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { user: { select: { name: true, email: true } } },
    }),
    db.user.findMany({
      where: { role: "CLIENT" },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
  ]);

  const data = {
    quotes: quotes.map((q) => ({
      id: q.id,
      reference: q.reference,
      name: q.name,
      company: q.company,
      email: q.email,
      whatsapp: q.whatsapp,
      plan: q.plan,
      poles: q.poles as { id: string; label: string; base: number }[] | null,
      options: q.options as { id: string; label: string; price: number }[] | null,
      urgency: q.urgency,
      estMin: q.estMin,
      estMax: q.estMax,
      currency: q.currency,
      message: q.message,
      status: q.status,
      createdAt: q.createdAt.toISOString(),
    })),
    invoices: invoices.map((inv) => ({
      id: inv.id,
      number: inv.number,
      title: inv.title,
      amount: inv.amount,
      currency: inv.currency,
      status: inv.status,
      dueDate: inv.dueDate?.toISOString() ?? null,
      clientName: inv.user.name,
      clientEmail: inv.user.email,
      createdAt: inv.createdAt.toISOString(),
    })),
    transactions: transactions.map((tx) => ({
      id: tx.id,
      reference: tx.reference,
      saspayReference: tx.saspayReference,
      kind: tx.kind,
      flow: tx.flow,
      network: tx.network,
      amount: tx.amount,
      currency: tx.currency,
      status: tx.status,
      clientName: tx.user.name,
      createdAt: tx.createdAt.toISOString(),
    })),
    clients,
  };

  return <BillingView data={data} />;
}
