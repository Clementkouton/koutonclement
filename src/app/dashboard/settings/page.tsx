import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { SettingsView } from "@/components/dashboard/settings-view";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const apiKeys = await db.apiKey.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <SettingsView
      user={{
        name: user.name,
        email: user.email,
        company: user.company,
        phone: user.phone,
        role: user.role,
      }}
      apiKeys={apiKeys.map((k) => ({
        id: k.id,
        name: k.name,
        key: k.key,
        createdAt: k.createdAt.toISOString(),
        lastUsedAt: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
      }))}
    />
  );
}
