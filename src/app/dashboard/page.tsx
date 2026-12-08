import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { can, homeForRole } from "@/lib/rbac";
import { ClientOverview } from "@/components/dashboard/client-overview";
import { AdminOverview } from "@/components/dashboard/admin/admin-overview";

/**
 * Vue d'accueil du dashboard — intelligente par rôle :
 * CLIENT → Portail Client ; équipe → Centre de Commandement
 * (SUPPORT, sans accès à l'overview, rejoint directement sa messagerie).
 */
export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.suspended) redirect("/login?error=suspended");

  if (user.role === "CLIENT") return <ClientOverview user={user} />;
  if (!can(user.role, "overview")) redirect(homeForRole(user.role));

  return <AdminOverview user={user} />;
}
