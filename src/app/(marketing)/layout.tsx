import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { AiWidget } from "@/components/marketing/ai-widget";
import { MaintenanceScreen } from "@/components/marketing/maintenance-screen";
import { getSessionPayload } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/rbac";
import { db } from "@/lib/db";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionPayload();
  const user = session ? { name: session.name, role: session.role } : null;

  // Mode maintenance (piloté depuis /dashboard/admin/system) : visiteurs et
  // clients voient l'écran de maintenance ; l'équipe connectée continue de
  // naviguer pour tester la plateforme. DB indisponible → vitrine normale.
  try {
    const config = await db.systemConfig.findUnique({
      where: { id: "platform" },
      select: { maintenanceMode: true, maintenanceMessage: true },
    });
    const teamMember = session ? ADMIN_ROLES.includes(session.role) : false;
    if (config?.maintenanceMode && !teamMember) {
      return <MaintenanceScreen message={config.maintenanceMessage} />;
    }
  } catch {
    // Ne jamais bloquer la vitrine si la configuration est inaccessible.
  }

  return (
    <div className="min-h-screen bg-night">
      <Navbar user={user} />
      <main>{children}</main>
      <Footer />
      <AiWidget />
    </div>
  );
}
