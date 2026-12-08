import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { InvoicesView, type InvoiceData } from "@/components/dashboard/invoices-view";

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const paymentCallback = params.payment === "callback";

  const invoices = await db.invoice.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const data: InvoiceData[] = invoices.map((inv) => ({
    id: inv.id,
    number: inv.number,
    title: inv.title,
    amount: inv.amount,
    currency: inv.currency,
    status: inv.status,
    dueDate: inv.dueDate ? inv.dueDate.toISOString() : null,
    createdAt: inv.createdAt.toISOString(),
    notes: inv.notes,
    items: (inv.items as { label: string; qty: number; unitPrice: number }[] | null) ?? null,
  }));

  return (
    <InvoicesView
      invoices={data}
      client={{ name: user.name, email: user.email, company: user.company }}
      paymentCallback={paymentCallback}
    />
  );
}
