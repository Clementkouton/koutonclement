import { Navbar } from "@/components/marketing/navbar";
import { Footer } from "@/components/marketing/footer";
import { AiWidget } from "@/components/marketing/ai-widget";
import { getSessionPayload } from "@/lib/auth";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionPayload();
  const user = session ? { name: session.name, role: session.role } : null;

  return (
    <div className="min-h-screen bg-night">
      <Navbar user={user} />
      <main>{children}</main>
      <Footer />
      <AiWidget />
    </div>
  );
}
