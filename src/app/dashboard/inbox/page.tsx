import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ChatView, type ChatMessageData } from "@/components/dashboard/chat-view";

export default async function InboxPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const messages = await db.message.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  const data: ChatMessageData[] = messages.map((m) => ({
    id: m.id,
    sender: m.sender,
    body: m.body,
    createdAt: m.createdAt.toISOString(),
  }));

  return <ChatView messages={data} clientName={user.name} />;
}
