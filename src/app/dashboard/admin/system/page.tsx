import { db } from "@/lib/db";
import { requirePageRole } from "@/lib/rbac-server";
import { can } from "@/lib/rbac";
import { getSystemConfig, getSystemHealth } from "@/lib/system";
import { SystemView } from "@/components/dashboard/admin/system-view";

/**
 * Système, Maintenance & Logs — pilotage technique de la plateforme :
 * mode maintenance, contrôle des modules (inscriptions, assistant Groq,
 * SasPay Softpay / carte), santé Neon/Groq/SasPay et logs filtrables
 * (webhooks SasPay, erreurs API, connexions, actions de l'équipe).
 */
export default async function AdminSystemPage() {
  const admin = await requirePageRole("system");

  const [config, health, logs, webhooks] = await Promise.all([
    getSystemConfig(),
    getSystemHealth(),
    db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 80, include: { user: { select: { name: true } } } }),
    db.webhookEvent.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
  ]);

  const data = {
    config: {
      maintenanceMode: config.maintenanceMode,
      maintenanceMessage: config.maintenanceMessage,
      allowRegistrations: config.allowRegistrations,
      groqChatEnabled: config.groqChatEnabled,
      saspaySoftpayEnabled: config.saspaySoftpayEnabled,
      saspayCardEnabled: config.saspayCardEnabled,
    },
    health,
    logs: logs.map((log) => ({
      id: log.id,
      type: log.type,
      actor: log.actor,
      message: log.message,
      actorName: log.user?.name ?? null,
      createdAt: log.createdAt.toISOString(),
    })),
    webhooks: webhooks.map((event) => ({
      id: event.id,
      provider: event.provider,
      eventType: event.eventType,
      reference: event.reference,
      processed: event.processedAt != null,
      createdAt: event.createdAt.toISOString(),
    })),
  };

  return <SystemView data={data} canWrite={can(admin.role, "system_write")} />;
}
