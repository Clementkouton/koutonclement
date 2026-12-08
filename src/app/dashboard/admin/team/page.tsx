import { db } from "@/lib/db";
import { requirePageRole } from "@/lib/rbac-server";
import { TeamView } from "@/components/dashboard/admin/team-view";

/**
 * Équipe & Rôles Stricts — gestion des collaborateurs de Clément Labs avec
 * matrice de permissions RBAC. Réservé au SUPER_ADMIN : ajout de membres,
 * changement de rôle, suspension, révocation. Le compte SUPER_ADMIN est
 * protégé (aucune modification possible).
 */
export default async function AdminTeamPage() {
  await requirePageRole("team");

  const [members, audit] = await Promise.all([
    db.user.findMany({
      where: { role: { not: "CLIENT" } },
      orderBy: { createdAt: "asc" },
    }),
    db.activityLog.findMany({
      where: { type: { startsWith: "team." } },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  const data = {
    members: members.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.role,
      suspended: m.suspended,
      lastLoginAt: m.lastLoginAt?.toISOString() ?? null,
      createdAt: m.createdAt.toISOString(),
    })),
    audit: audit.map((log) => ({
      id: log.id,
      type: log.type,
      message: log.message,
      actorName: log.user?.name ?? "Système",
      createdAt: log.createdAt.toISOString(),
    })),
  };

  return <TeamView data={data} />;
}
