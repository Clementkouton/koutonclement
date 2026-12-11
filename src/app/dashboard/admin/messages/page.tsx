import { db } from "@/lib/db";
import { requirePageRole } from "@/lib/rbac-server";
import { MessagesView } from "@/components/dashboard/admin/messages-view";

/**
 * Messagerie & Contacts — boîte de réception unifiée : demandes du
 * formulaire /contact (statut Nouveau / En cours / Traité, réponse directe)
 * et chat support temps réel avec chaque client.
 */
export default async function AdminMessagesPage() {
  await requirePageRole("messages");

  const [contacts, clients, messages] = await Promise.all([
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    db.user.findMany({
      where: { role: "CLIENT" },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, company: true, lastLoginAt: true },
    }),
    db.message.findMany({ orderBy: { createdAt: "desc" }, take: 300 }),
  ]);

  const data = {
    contacts: contacts.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      whatsapp: c.whatsapp,
      projectType: c.projectType,
      budget: c.budget,
      message: c.message,
      status: c.status,
      read: c.read,
      createdAt: c.createdAt.toISOString(),
    })),
    clients: clients.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      company: c.company,
    })),
    messages: messages.map((m) => ({
      id: m.id,
      userId: m.userId,
      sender: m.sender,
      body: m.body,
      read: m.read,
      createdAt: m.createdAt.toISOString(),
    })),
  };

  return <MessagesView data={data} />;
}
