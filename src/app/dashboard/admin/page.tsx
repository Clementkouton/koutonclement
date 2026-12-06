import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { AdminView, type AdminData } from "@/components/dashboard/admin-view";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [contactMessages, clients, projects, quotes, invoices] = await Promise.all([
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    db.user.findMany({
      where: { role: "CLIENT" },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { invoices: true } } },
    }),
    db.clientProject.findMany({ orderBy: { updatedAt: "desc" }, include: { user: { select: { name: true } } } }),
    db.quoteRequest.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    db.invoice.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  const data: AdminData = {
    contactMessages: contactMessages.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      whatsapp: m.whatsapp,
      projectType: m.projectType,
      budget: m.budget,
      message: m.message,
      read: m.read,
      createdAt: m.createdAt.toISOString(),
    })),
    clients: clients.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      company: c.company,
      planType: c.planType,
      planStatus: c.planStatus,
      creditsTotal: c.creditsTotal,
      creditsUsed: c.creditsUsed,
      invoicesCount: c._count.invoices,
      createdAt: c.createdAt.toISOString(),
    })),
    projects: projects.map((p) => ({
      id: p.id,
      clientName: p.user.name,
      name: p.name,
      description: p.description,
      progress: p.progress,
      status: p.status,
      updatedAt: p.updatedAt.toISOString(),
    })),
    quotes: quotes.map((q) => ({
      id: q.id,
      name: q.name,
      email: q.email,
      plan: q.plan,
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
      clientName: inv.user.name,
      clientEmail: inv.user.email,
      createdAt: inv.createdAt.toISOString(),
    })),
  };

  return <AdminView data={data} />;
}
