import { db } from "@/lib/db";
import { requirePageRole } from "@/lib/rbac-server";
import { can } from "@/lib/rbac";
import { ClientsView } from "@/components/dashboard/admin/clients-view";

/**
 * Clients & Projets — gestion complète des comptes clients, statut des
 * projets, crédits IA alloués et suivi des livrables. Lecture seule pour
 * le rôle SUPPORT (capacité clients sans clients_write).
 */
export default async function AdminClientsPage() {
  const admin = await requirePageRole("clients");

  const clients = await db.user.findMany({
    where: { role: "CLIENT" },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { invoices: true, clientProjects: true, workflows: true } },
      clientProjects: { orderBy: { updatedAt: "desc" } },
    },
  });

  const data = clients.map((client) => ({
    id: client.id,
    name: client.name,
    email: client.email,
    company: client.company,
    phone: client.phone,
    planType: client.planType,
    planStatus: client.planStatus,
    creditsTotal: client.creditsTotal,
    creditsUsed: client.creditsUsed,
    invoicesCount: client._count.invoices,
    workflowsCount: client._count.workflows,
    createdAt: client.createdAt.toISOString(),
    projects: client.clientProjects.map((project) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      progress: project.progress,
      status: project.status,
      updatedAt: project.updatedAt.toISOString(),
    })),
  }));

  return <ClientsView data={data} canWrite={can(admin.role, "clients_write")} />;
}
