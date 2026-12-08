"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac-server";
import { ROLE_LABELS, type Role } from "@/lib/rbac";
import bcrypt from "bcryptjs";

// ============================================================
// Actions d'administration — Clément Labs
// ------------------------------------------------------------
// Toutes les actions passent par requireRole (vérification JWT +
// rôle EN BASE + suspension). Journal d'audit automatique dans
// ActivityLog pour chaque action sensible.
// ============================================================

const DELIVERY_STAGES = ["AUDIT", "DEV", "UAT", "DELIVERED"] as const;
const CONTACT_STATUSES = ["NEW", "IN_PROGRESS", "DONE"] as const;
const TEAM_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT", "DEVELOPER"] as const;

function revalidateAdmin(paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

// ---------- Configuration plateforme & maintenance ----------

/**
 * Met à jour la configuration plateforme (mode maintenance, modules,
 * inscriptions). Réservé aux rôles avec la capacité system_write.
 */
export async function setSystemConfig(input: {
  maintenanceMode?: boolean;
  maintenanceMessage?: string | null;
  allowRegistrations?: boolean;
  groqChatEnabled?: boolean;
  saspaySoftpayEnabled?: boolean;
  saspayCardEnabled?: boolean;
}) {
  const admin = await requireRole("system_write");

  const data: Record<string, unknown> = {};
  if (typeof input.maintenanceMode === "boolean") data.maintenanceMode = input.maintenanceMode;
  if (input.maintenanceMessage !== undefined) {
    const message = input.maintenanceMessage?.trim();
    data.maintenanceMessage = message ? message.slice(0, 500) : null;
  }
  for (const key of ["allowRegistrations", "groqChatEnabled", "saspaySoftpayEnabled", "saspayCardEnabled"] as const) {
    if (typeof input[key] === "boolean") data[key] = input[key];
  }
  if (Object.keys(data).length === 0) throw new Error("Aucun changement fourni");

  const config = await db.systemConfig.upsert({
    where: { id: "platform" },
    update: data,
    create: { id: "platform", ...data },
  });

  await db.activityLog.create({
    data: {
      userId: admin.id,
      actor: "ADMIN",
      type: "system.config",
      message: `Configuration plateforme mise à jour${
        data.maintenanceMode !== undefined
          ? ` — mode maintenance ${data.maintenanceMode ? "ACTIVÉ" : "désactivé"}`
          : ""
      }`,
      meta: input,
    },
  });

  revalidateAdmin(["/dashboard/admin/system", "/dashboard"]);
  revalidatePath("/", "layout"); // la vitrine reflète immédiatement la maintenance
  return { ok: true, config };
}

// ---------- Équipe & rôles (RBAC) ----------

/** Ajoute un collaborateur à l'équipe (réservé au SUPER_ADMIN). */
export async function adminCreateTeamMember(input: {
  name: string;
  email: string;
  role: string;
  password: string;
}) {
  await requireRole("team");

  const name = input.name.trim();
  const email = input.email.toLowerCase().trim();
  const role = input.role as (typeof TEAM_ROLES)[number];

  if (name.length < 2) throw new Error("Nom complet requis");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("E-mail professionnel invalide");
  if (!TEAM_ROLES.includes(role)) throw new Error("Rôle invalide");
  if (input.password.length < 8) throw new Error("Le mot de passe temporaire doit faire 8 caractères minimum");

  const exists = await db.user.findFirst({ where: { email } });
  if (exists) throw new Error("Un compte existe déjà avec cet e-mail");

  const created = await db.user.create({
    data: {
      name,
      email,
      role,
      passwordHash: await bcrypt.hash(input.password, 10),
    },
  });

  await db.activityLog.create({
    data: {
      userId: created.id,
      actor: "ADMIN",
      type: "team.created",
      message: `Collaborateur ajouté — ${name} (${email}) avec le rôle ${ROLE_LABELS[role as Role]}`,
      meta: { email, role },
    },
  });

  revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
  return { ok: true, id: created.id };
}

/** Modifie le rôle d'un collaborateur (protégé : SUPER_ADMIN intouchable). */
export async function adminUpdateTeamRole(input: { userId: string; role: string }) {
  await requireRole("team");

  const role = input.role as (typeof TEAM_ROLES)[number];
  if (!TEAM_ROLES.includes(role)) throw new Error("Rôle invalide");

  const target = await db.user.findUnique({ where: { id: input.userId } });
  if (!target) throw new Error("Collaborateur introuvable");
  if (target.role === "SUPER_ADMIN") throw new Error("Le compte Super Admin ne peut pas être modifié");
  if (target.role === "CLIENT") throw new Error("Ce compte est un client — utilisez la gestion des clients");

  await db.user.update({ where: { id: target.id }, data: { role } });

  await db.activityLog.create({
    data: {
      userId: target.id,
      actor: "ADMIN",
      type: "team.role_updated",
      message: `Rôle de ${target.name} (${target.email}) : ${target.role} → ${ROLE_LABELS[role as Role]}`,
      meta: { previousRole: target.role, newRole: role },
    },
  });

  revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
  return { ok: true };
}

/** Suspend ou réactive un collaborateur (protégé : SUPER_ADMIN intouchable). */
export async function adminToggleSuspend(input: { userId: string; suspended: boolean }) {
  await requireRole("team");

  const target = await db.user.findUnique({ where: { id: input.userId } });
  if (!target) throw new Error("Collaborateur introuvable");
  if (target.role === "SUPER_ADMIN") throw new Error("Le compte Super Admin ne peut pas être suspendu");
  if (target.role === "CLIENT") throw new Error("Ce compte est un client — utilisez la gestion des clients");

  await db.user.update({ where: { id: target.id }, data: { suspended: input.suspended } });

  await db.activityLog.create({
    data: {
      userId: target.id,
      actor: "ADMIN",
      type: input.suspended ? "team.suspended" : "team.reactivated",
      message: input.suspended
        ? `Accès suspendu — ${target.name} (${target.email})`
        : `Accès réactivé — ${target.name} (${target.email})`,
    },
  });

  revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
  return { ok: true };
}

/** Révoque définitivement l'accès d'un collaborateur (SUPER_ADMIN, jamais sur SUPER_ADMIN). */
export async function adminDeleteTeamMember(input: { userId: string }) {
  const admin = await requireRole("team");

  const target = await db.user.findUnique({ where: { id: input.userId } });
  if (!target) throw new Error("Collaborateur introuvable");
  if (target.role === "SUPER_ADMIN") throw new Error("Le compte Super Admin ne peut pas être supprimé");
  if (target.role === "CLIENT") throw new Error("Ce compte est un client — utilisez la gestion des clients");
  if (target.id === admin.id) throw new Error("Vous ne pouvez pas supprimer votre propre compte");

  await db.user.delete({ where: { id: target.id } });

  await db.activityLog.create({
    data: {
      userId: admin.id,
      actor: "ADMIN",
      type: "team.deleted",
      message: `Collaborateur supprimé — ${target.name} (${target.email}, ancien rôle ${target.role})`,
      meta: { email: target.email, role: target.role },
    },
  });

  revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
  return { ok: true };
}

// ---------- Messagerie & contacts ----------

/** Change le statut de traitement d'une demande /contact. */
export async function updateContactStatus(input: { id: string; status: string }) {
  await requireRole("messages");

  const status = input.status as (typeof CONTACT_STATUSES)[number];
  if (!CONTACT_STATUSES.includes(status)) throw new Error("Statut invalide");

  await db.contactMessage.update({
    where: { id: input.id },
    data: { status, read: status !== "NEW" },
  });

  revalidateAdmin(["/dashboard/admin/messages"]);
  return { ok: true };
}

/**
 * Répond à une demande /contact directement dans la messagerie client :
 * si un compte client existe avec cet e-mail, la réponse y est déposée et
 * la demande passe en Traité — sinon le client doit répondre par e-mail.
 */
export async function adminReplyContact(input: { contactId: string; body: string }) {
  await requireRole("messages");

  const contact = await db.contactMessage.findUnique({ where: { id: input.contactId } });
  if (!contact) throw new Error("Demande introuvable");

  const body = input.body.trim().slice(0, 4000);
  if (!body) throw new Error("La réponse ne peut pas être vide");

  const client = await db.user.findFirst({ where: { email: contact.email.toLowerCase().trim() } });
  if (!client) {
    throw new Error("Aucun compte client lié à cet e-mail — utilisez « Répondre par e-mail »");
  }

  await db.message.create({
    data: { userId: client.id, sender: "ADMIN", body, read: false },
  });
  await db.contactMessage.update({ where: { id: contact.id }, data: { status: "DONE", read: true } });

  await db.activityLog.create({
    data: {
      userId: client.id,
      actor: "ADMIN",
      type: "contact.replied",
      message: `Réponse envoyée à ${contact.name} (${contact.email}) depuis la messagerie admin`,
    },
  });

  revalidateAdmin(["/dashboard/admin/messages", "/dashboard/inbox"]);
  return { ok: true, clientEmail: client.email };
}

/** Envoie un message au client dans la messagerie interne (chat support). */
export async function adminSendClientMessage(input: { userId: string; body: string }) {
  await requireRole("messages");

  const body = input.body.trim().slice(0, 4000);
  if (!body) throw new Error("Message vide");

  const client = await db.user.findFirst({ where: { id: input.userId, role: "CLIENT" } });
  if (!client) throw new Error("Client introuvable");

  const created = await db.message.create({
    data: { userId: client.id, sender: "ADMIN", body, read: false },
  });

  revalidateAdmin(["/dashboard/admin/messages"]);
  return { ok: true, id: created.id };
}

/** Marque la conversation d'un client comme lue (côté équipe). */
export async function adminMarkConversationRead(input: { userId: string }) {
  await requireRole("messages");
  await db.message.updateMany({
    where: { userId: input.userId, sender: "CLIENT", read: false },
    data: { read: true },
  });
  revalidateAdmin(["/dashboard/admin/messages"]);
  return { ok: true };
}

// ---------- Livraisons & livrables (pipeline Kanban) ----------

export interface DeliveryInput {
  id?: string;
  clientId: string;
  clientProjectId?: string | null;
  title: string;
  stage: string;
  accessUrl?: string | null;
  accessKeys?: string[] | null;
  documentationUrl?: string | null;
  notes?: string | null;
}

function deliveryData(input: DeliveryInput) {
  const stage = input.stage as (typeof DELIVERY_STAGES)[number];
  if (!DELIVERY_STAGES.includes(stage)) throw new Error("Étape de pipeline invalide");

  const title = input.title.trim();
  if (title.length < 2) throw new Error("Titre du livrable requis");

  const keys = (input.accessKeys ?? [])
    .map((k) => k.trim())
    .filter(Boolean)
    .slice(0, 20);

  return {
    clientId: input.clientId,
    clientProjectId: input.clientProjectId || null,
    title: title.slice(0, 160),
    stage,
    accessUrl: input.accessUrl?.trim() || null,
    accessKeys: keys.length > 0 ? keys : undefined,
    documentationUrl: input.documentationUrl?.trim() || null,
    notes: input.notes?.trim().slice(0, 2000) || null,
  };
}

/** Crée une livraison dans le pipeline Kanban. */
export async function createDelivery(input: DeliveryInput) {
  const admin = await requireRole("deliveries");

  const client = await db.user.findFirst({ where: { id: input.clientId, role: "CLIENT" } });
  if (!client) throw new Error("Client introuvable — sélectionnez un compte client");

  const created = await db.delivery.create({
    data: {
      ...deliveryData(input),
      deliveredAt: input.stage === "DELIVERED" ? new Date() : null,
    },
  });

  await db.activityLog.create({
    data: {
      userId: admin.id,
      actor: "ADMIN",
      type: "delivery.created",
      message: `Livrable « ${created.title} » créé pour ${client.name} — étape ${created.stage}`,
      meta: { deliveryId: created.id, stage: created.stage },
    },
  });

  revalidateAdmin(["/dashboard/admin/deliveries", "/dashboard/invoices"]);
  return { ok: true, id: created.id };
}

/** Met à jour une livraison (étape, liens, clés, documentation, validation client). */
export async function updateDelivery(input: DeliveryInput & { id: string; clientValidated?: boolean }) {
  const admin = await requireRole("deliveries");

  const existing = await db.delivery.findUnique({ where: { id: input.id } });
  if (!existing) throw new Error("Livrable introuvable");

  const data = { ...deliveryData(input) } as Record<string, unknown>;
  if (typeof input.clientValidated === "boolean") data.clientValidated = input.clientValidated;
  if (input.stage === "DELIVERED" && !existing.deliveredAt) data.deliveredAt = new Date();

  await db.delivery.update({ where: { id: existing.id }, data });

  const stageChanged = existing.stage !== input.stage;
  if (stageChanged || typeof input.clientValidated === "boolean") {
    await db.activityLog.create({
      data: {
        userId: admin.id,
        actor: "ADMIN",
        type: "delivery.updated",
        message: stageChanged
          ? `Livrable « ${existing.title} » : ${existing.stage} → ${input.stage}`
          : `Livrable « ${existing.title} » : validation client ${input.clientValidated ? "accordée" : "retirée"}`,
        meta: { deliveryId: existing.id, stage: input.stage },
      },
    });
  }

  revalidateAdmin(["/dashboard/admin/deliveries"]);
  return { ok: true };
}

/** Change uniquement l'étape du pipeline (boutons du Kanban). */
export async function moveDeliveryStage(input: { id: string; stage: string }) {
  const admin = await requireRole("deliveries");

  const stage = input.stage as (typeof DELIVERY_STAGES)[number];
  if (!DELIVERY_STAGES.includes(stage)) throw new Error("Étape de pipeline invalide");

  const existing = await db.delivery.findUnique({ where: { id: input.id } });
  if (!existing) throw new Error("Livrable introuvable");

  await db.delivery.update({
    where: { id: existing.id },
    data: { stage, deliveredAt: stage === "DELIVERED" ? (existing.deliveredAt ?? new Date()) : existing.deliveredAt },
  });

  await db.activityLog.create({
    data: {
      userId: admin.id,
      actor: "ADMIN",
      type: "delivery.stage_moved",
      message: `Livrable « ${existing.title} » : ${existing.stage} → ${stage}`,
      meta: { deliveryId: existing.id },
    },
  });

  revalidateAdmin(["/dashboard/admin/deliveries"]);
  return { ok: true };
}

/** Supprime une livraison du pipeline. */
export async function deleteDelivery(input: { id: string }) {
  const admin = await requireRole("deliveries");

  const existing = await db.delivery.findUnique({ where: { id: input.id } });
  if (!existing) throw new Error("Livrable introuvable");

  await db.delivery.delete({ where: { id: existing.id } });
  await db.activityLog.create({
    data: {
      userId: admin.id,
      actor: "ADMIN",
      type: "delivery.deleted",
      message: `Livrable « ${existing.title} » supprimé du pipeline`,
    },
  });

  revalidateAdmin(["/dashboard/admin/deliveries"]);
  return { ok: true };
}
