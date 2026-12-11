import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { WalletsView } from "@/components/dashboard/wallets-view";
import { PLAN_PRICES, type SasPayPlanType } from "@/lib/payments";

export default async function WalletsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const params = await searchParams;
  const planParam = typeof params.plan === "string" ? params.plan.toUpperCase() : null;
  // Plan valide uniquement (jamais un montant fourni par le navigateur).
  const initialPlan =
    planParam && planParam in PLAN_PRICES ? (planParam as SasPayPlanType) : null;
  const paymentCallback = params.payment === "callback";

  return (
    <WalletsView
      user={{
        name: user.name,
        email: user.email,
        planType: user.planType,
        planStatus: user.planStatus,
        planRenewsAt: user.planRenewsAt ? user.planRenewsAt.toISOString() : null,
        creditsTotal: user.creditsTotal,
        creditsUsed: user.creditsUsed,
      }}
      initialPlan={initialPlan}
      paymentCallback={paymentCallback}
    />
  );
}
