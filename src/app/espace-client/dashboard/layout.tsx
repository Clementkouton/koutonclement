import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PortalShell } from "@/components/portal/PortalShell";
import { portalDemo } from "@/content/portal";

export const metadata: Metadata = {
  title: "Espace Client",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect("/espace-client/connexion");
  }

  let user: { name: string; company: string | null } | null = null;
  try {
    user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { name: true, company: true },
    });
  } catch {
    user = null;
  }

  const name = user?.name ?? portalDemo.user.name;
  const company = user?.company ?? portalDemo.user.company;
  const initials =
    name
      .split(" ")
      .map((part) => part[0] ?? "")
      .slice(0, 2)
      .join("")
      .toUpperCase() || "WG";

  return (
    <PortalShell
      user={{
        name,
        email: session.email,
        role: session.role,
        company,
        initials,
        plan: portalDemo.user.plan,
      }}
    >
      {children}
    </PortalShell>
  );
}
