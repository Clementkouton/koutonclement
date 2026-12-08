"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

/** Envoi d'un message dans la messagerie client (persistance DB). */
export async function sendMessage(body: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");

  const clean = body.trim().slice(0, 4000);
  if (!clean) throw new Error("Message vide");

  await db.message.create({
    data: { userId: user.id, sender: "CLIENT", body: clean, read: false },
  });

  // Réponse automatique contextuelle de Clément (simulation de suivi réactif)
  const lower = clean.toLowerCase();
  let autoReply: string | null = null;
  if (lower.includes("facture") || lower.includes("paiement")) {
    autoReply =
      "Bonjour ! Pour toute question de facturation : la facture du mois est disponible dans l'onglet Factures. Je peux aussi la renvoyer ou ajuster une ligne si besoin.";
  } else if (lower.includes("bug") || lower.includes("erreur") || lower.includes("problème")) {
    autoReply =
      "Merci pour le signalement — je regarde ça immédiatement. Si possible, envoyez une capture d'écran ou l'heure exacte de l'erreur pour accélérer le diagnostic.";
  } else if (lower.includes("ajout") || lower.includes("modification") || lower.includes("évolution")) {
    autoReply =
      "Bonne idée ! Je note la demande d'ajustement et je vous propose une estimation (délai + éventuels crédits) sous 24h ouvrées.";
  } else {
    autoReply =
      "Message bien reçu — merci ! Je vous réponds en détail très vite. En cas d'urgence, écrivez aussi sur WhatsApp.";
  }
  await db.message.create({
    data: { userId: user.id, sender: "ADMIN", body: autoReply, read: true },
  });

  revalidatePath("/dashboard/inbox");
  return { ok: true };
}

/** Marque les messages de l'admin comme lus pour le client. */
export async function markAdminMessagesRead() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");
  await db.message.updateMany({
    where: { userId: user.id, sender: "ADMIN", read: false },
    data: { read: true },
  });
  return { ok: true };
}

/** Mise à jour du profil client. */
export async function updateProfile(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");

  const name = String(formData.get("name") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (name.length < 2) throw new Error("Nom invalide");

  await db.user.update({
    where: { id: user.id },
    data: { name, company: company || null, phone: phone || null },
  });

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Changement de mot de passe sécurisé. */
export async function changePassword(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");

  if (next.length < 8) throw new Error("Le nouveau mot de passe doit faire 8 caractères minimum");

  const valid = await bcrypt.compare(current, user.passwordHash);
  if (!valid) throw new Error("Mot de passe actuel incorrect");

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });

  return { ok: true };
}

/** Création d'une clé API pour le client. */
export async function createApiKey(name: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");

  const clean = name.trim().slice(0, 60) || "Nouvelle clé";
  const key = `wg_live_${crypto.randomUUID().replace(/-/g, "").slice(0, 32)}`;

  const created = await db.apiKey.create({
    data: { userId: user.id, name: clean, key },
  });

  revalidatePath("/dashboard/settings");
  return { ok: true, key: created.key };
}

/** Révocation d'une clé API. */
export async function revokeApiKey(id: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non autorisé");

  await db.apiKey.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

// ---------- Actions ADMIN ----------

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") throw new Error("Accès réservé à l'administrateur");
  return user;
}

/** Création d'une facture pour un client. */
export async function adminCreateInvoice(input: {
  userId: string;
  title: string;
  currency: string;
  dueDate: string;
  items: { label: string; qty: number; unitPrice: number }[];
  notes?: string;
}) {
  await requireAdmin();

  const amount = input.items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0);
  if (amount <= 0) throw new Error("Le total de la facture doit être positif");

  const year = new Date().getFullYear();
  const count = await db.invoice.count();
  const number = `INV-${year}-${String(count + 1).padStart(3, "0")}`;

  await db.invoice.create({
    data: {
      userId: input.userId,
      number,
      title: input.title.trim(),
      amount,
      currency: input.currency,
      status: "PENDING",
      dueDate: new Date(input.dueDate),
      items: input.items,
      notes: input.notes?.trim() || null,
    },
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/invoices");
  return { ok: true, number };
}

/** Mise à jour de l'avancement d'un projet client. */
export async function updateProjectProgress(input: {
  projectId: string;
  progress: number;
  status?: "IN_PROGRESS" | "DONE" | "ON_HOLD";
}) {
  await requireAdmin();

  const progress = Math.min(100, Math.max(0, Math.round(input.progress)));
  await db.clientProject.update({
    where: { id: input.projectId },
    data: {
      progress,
      status: input.status ?? (progress >= 100 ? "DONE" : "IN_PROGRESS"),
    },
  });

  revalidatePath("/dashboard/admin");
  return { ok: true };
}

/** Marque un message de contact comme lu. */
export async function markContactMessageRead(id: string) {
  await requireAdmin();
  await db.contactMessage.update({ where: { id }, data: { read: true } });
  revalidatePath("/dashboard/admin");
  return { ok: true };
}

/** Ajustement du plan / crédits d'un client (usage interne admin). */
export async function adminUpdateCredits(input: { userId: string; creditsTotal: number }) {
  await requireAdmin();
  await db.user.update({
    where: { id: input.userId },
    data: { creditsTotal: Math.max(0, Math.round(input.creditsTotal)) },
  });
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/wallets");
  return { ok: true };
}
