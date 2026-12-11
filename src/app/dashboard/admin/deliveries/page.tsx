import { db } from "@/lib/db";
import { requirePageRole } from "@/lib/rbac-server";
import { DeliveriesView } from "@/components/dashboard/admin/deliveries-view";

/**
 * Livraisons & Livrables — pipeline Kanban (Audit, En développement,
 * En recette, Livré) avec liens d'accès, clés, documentation et validation
 * client. Capacité deliveries : SUPER_ADMIN, ADMIN, MANAGER, DEVELOPER.
 */
export default async function AdminDeliveriesPage() {
  await requirePageRole("deliveries");

  const [deliveries, clients, projects] = await Promise.all([
    db.delivery.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        client: { select: { name: true, email: true, company: true } },
        project: { select: { id: true, name: true } },
      },
    }),
    db.user.findMany({
      where: { role: "CLIENT" },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
    db.clientProject.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, userId: true },
    }),
  ]);

  const data = {
    deliveries: deliveries.map((d) => ({
      id: d.id,
      clientId: d.clientId,
      clientName: d.client.name,
      clientEmail: d.client.email,
      clientCompany: d.client.company,
      clientProjectId: d.clientProjectId,
      projectName: d.project?.name ?? null,
      title: d.title,
      stage: d.stage,
      accessUrl: d.accessUrl,
      accessKeys: (d.accessKeys as string[] | null) ?? [],
      documentationUrl: d.documentationUrl,
      notes: d.notes,
      clientValidated: d.clientValidated,
      deliveredAt: d.deliveredAt?.toISOString() ?? null,
      updatedAt: d.updatedAt.toISOString(),
    })),
    clients,
    projects,
  };

  return <DeliveriesView data={data} />;
}
