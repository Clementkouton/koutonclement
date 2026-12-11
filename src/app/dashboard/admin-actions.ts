"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/rbac-server";
import { ROLE_LABELS, type Role } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { actionError, type ActionResult } from "@/lib/action-result";
import bcrypt from "bcryptjs";

// ============================================================
// Actions d'administration — Clément Labs
// ------------------------------------------------------------
// Toutes les actions passent par requireRole (vérification JWT +
// rôle EN BASE + suspension). Chaque action est encapsulée dans
// try / catch et retourne { ok, data? } | { ok, error } — aucune
// exception brute ne provoque de crash Server Components render.
// Journal d'audit systématique dans AuditLog (table ActivityLog).
// ============================================================

const DELIVERY_STAGES = ["AUDIT", "DEV", "UAT", "DELIVERED"] as const;
const CONTACT_STATUSES = ["NEW", "IN_PROGRESS", "DONE"] as const;
const TEAM_ROLES = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT", "DEVELOPER"] as const;

const RELANCE_CHANNELS = ["WHATSAPP", "EMAIL", "CLIENT_SPACE"] as const;
type RelanceChannel = (typeof RELANCE_CHANNELS)[number];

function revalidateAdmin(paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

/** Numéro WhatsApp normalisé pour wa.me (E.164 sans « + »). */
function waMeUrl(rawPhone: string | null | undefined, message: string): string | null {
  if (!rawPhone) return null;
  let digits = rawPhone.replace(/[^\d]/g, "");
  if (!digits) return null;
  // Numéro béninois sans indicatif → +229 (règle métier Clément Labs).
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("229")) {
    // déjà l'indicatif
  } else if (digits.length <= 10) {
    digits = `229${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Lien mailto pré-rempli (objet + corps). */
function mailToUrl(email: string, subject: string, message: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject.slice(0, 200))}&body=${encodeURIComponent(message)}`;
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
}): Promise<ActionResult<{ maintenanceMode: boolean }>> {
  try {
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
    if (Object.keys(data).length === 0) return { ok: false, error: "Aucun changement fourni" };

    const config = await db.systemConfig.upsert({
      where: { id: "platform" },
      update: data,
      create: { id: "platform", ...data },
    });

    const maintenanceToggled = typeof data.maintenanceMode === "boolean";

    await logAudit({
      type: "system.config",
      message: `Configuration plateforme mise à jour par ${admin.name}${
        maintenanceToggled
          ? ` — mode maintenance ${data.maintenanceMode ? "ACTIVÉ" : "désactivé"}`
          : ""
      }`,
      userId: admin.id,
      actor: "ADMIN",
      category: "SYSTEM",
      // Activer la maintenance retire le site aux visiteurs → WARNING.
      severity: maintenanceToggled && data.maintenanceMode === true ? "WARNING" : "INFO",
      meta: { ...input, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/system", "/dashboard"]);
    revalidatePath("/", "layout"); // la vitrine reflète immédiatement la maintenance
    return { ok: true, data: { maintenanceMode: config.maintenanceMode } };
  } catch (error) {
    return actionError(error);
  }
}

// ---------- Équipe & rôles (RBAC) ----------

/** Ajoute un collaborateur à l'équipe (réservé au SUPER_ADMIN). */
export async function adminCreateTeamMember(input: {
  name: string;
  email: string;
  role: string;
  password: string;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireRole("team");

    const name = input.name.trim();
    const email = input.email.toLowerCase().trim();
    const role = input.role as (typeof TEAM_ROLES)[number];

    if (name.length < 2) return { ok: false, error: "Nom complet requis" };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "E-mail professionnel invalide" };
    if (!TEAM_ROLES.includes(role)) return { ok: false, error: "Rôle invalide" };
    if (input.password.length < 8) {
      return { ok: false, error: "Le mot de passe temporaire doit faire 8 caractères minimum" };
    }

    const exists = await db.user.findFirst({ where: { email } });
    if (exists) return { ok: false, error: "Un compte existe déjà avec cet e-mail" };

    const created = await db.user.create({
      data: {
        name,
        email,
        role,
        passwordHash: await bcrypt.hash(input.password, 10),
      },
    });

    await logAudit({
      type: "team.created",
      message: `Collaborateur ajouté — ${name} (${email}) avec le rôle ${ROLE_LABELS[role as Role]} par ${admin.name}`,
      userId: created.id,
      actor: "ADMIN",
      category: "TEAM",
      meta: { email, role, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return actionError(error);
  }
}

/** Modifie le rôle d'un collaborateur (protégé : SUPER_ADMIN intouchable). */
export async function adminUpdateTeamRole(input: { userId: string; role: string }): Promise<ActionResult> {
  try {
    const admin = await requireRole("team");

    const role = input.role as (typeof TEAM_ROLES)[number];
    if (!TEAM_ROLES.includes(role)) return { ok: false, error: "Rôle invalide" };

    const target = await db.user.findUnique({ where: { id: input.userId } });
    if (!target) return { ok: false, error: "Collaborateur introuvable" };
    if (target.role === "SUPER_ADMIN") {
      return { ok: false, error: "Le compte Super Admin ne peut pas être modifié" };
    }
    if (target.role === "CLIENT") {
      return { ok: false, error: "Ce compte est un client — utilisez la gestion des clients" };
    }

    await db.user.update({ where: { id: target.id }, data: { role } });

    await logAudit({
      type: "team.role_updated",
      message: `Rôle de ${target.name} (${target.email}) : ${target.role} → ${ROLE_LABELS[role as Role]} par ${admin.name}`,
      userId: target.id,
      actor: "ADMIN",
      category: "TEAM",
      severity: "WARNING",
      meta: { previousRole: target.role, newRole: role, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Suspend ou réactive un collaborateur (protégé : SUPER_ADMIN intouchable). */
export async function adminToggleSuspend(input: { userId: string; suspended: boolean }): Promise<ActionResult> {
  try {
    const admin = await requireRole("team");

    const target = await db.user.findUnique({ where: { id: input.userId } });
    if (!target) return { ok: false, error: "Collaborateur introuvable" };
    if (target.role === "SUPER_ADMIN") {
      return { ok: false, error: "Le compte Super Admin ne peut pas être suspendu" };
    }
    if (target.role === "CLIENT") {
      return { ok: false, error: "Ce compte est un client — utilisez la gestion des clients" };
    }

    await db.user.update({ where: { id: target.id }, data: { suspended: input.suspended } });

    await logAudit({
      type: input.suspended ? "team.suspended" : "team.reactivated",
      message: input.suspended
        ? `Accès suspendu — ${target.name} (${target.email}) par ${admin.name}`
        : `Accès réactivé — ${target.name} (${target.email}) par ${admin.name}`,
      userId: target.id,
      actor: "ADMIN",
      category: "TEAM",
      severity: input.suspended ? "WARNING" : "INFO",
      meta: { adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Révoque définitivement l'accès d'un collaborateur (SUPER_ADMIN, jamais sur SUPER_ADMIN). */
export async function adminDeleteTeamMember(input: { userId: string }): Promise<ActionResult> {
  try {
    const admin = await requireRole("team");

    const target = await db.user.findUnique({ where: { id: input.userId } });
    if (!target) return { ok: false, error: "Collaborateur introuvable" };
    if (target.role === "SUPER_ADMIN") {
      return { ok: false, error: "Le compte Super Admin ne peut pas être supprimé" };
    }
    if (target.role === "CLIENT") {
      return { ok: false, error: "Ce compte est un client — utilisez la gestion des clients" };
    }
    if (target.id === admin.id) {
      return { ok: false, error: "Vous ne pouvez pas supprimer votre propre compte" };
    }

    await db.user.delete({ where: { id: target.id } });

    await logAudit({
      type: "team.deleted",
      message: `Collaborateur supprimé — ${target.name} (${target.email}, ancien rôle ${target.role}) par ${admin.name}`,
      userId: admin.id,
      actor: "ADMIN",
      category: "TEAM",
      severity: "WARNING",
      meta: { email: target.email, role: target.role, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/team", "/dashboard/admin/system"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

// ---------- Messagerie & contacts ----------

/** Change le statut de traitement d'une demande /contact. */
export async function updateContactStatus(input: { id: string; status: string }): Promise<ActionResult> {
  try {
    await requireRole("messages");

    const status = input.status as (typeof CONTACT_STATUSES)[number];
    if (!CONTACT_STATUSES.includes(status)) return { ok: false, error: "Statut invalide" };

    await db.contactMessage.update({
      where: { id: input.id },
      data: { status, read: status !== "NEW" },
    });

    revalidateAdmin(["/dashboard/admin/messages"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/**
 * Répond à une demande /contact directement dans la messagerie client :
 * si un compte client existe avec cet e-mail, la réponse y est déposée et
 * la demande passe en Traité — sinon le client doit répondre par e-mail.
 */
export async function adminReplyContact(input: { contactId: string; body: string }): Promise<ActionResult<{ clientEmail: string }>> {
  try {
    const admin = await requireRole("messages");

    const contact = await db.contactMessage.findUnique({ where: { id: input.contactId } });
    if (!contact) return { ok: false, error: "Demande introuvable" };

    const body = input.body.trim().slice(0, 4000);
    if (!body) return { ok: false, error: "La réponse ne peut pas être vide" };

    const client = await db.user.findFirst({ where: { email: contact.email.toLowerCase().trim() } });
    if (!client) {
      return { ok: false, error: "Aucun compte client lié à cet e-mail — utilisez « Répondre par e-mail »" };
    }

    await db.message.create({
      data: { userId: client.id, sender: "ADMIN", body, read: false },
    });
    await db.contactMessage.update({ where: { id: contact.id }, data: { status: "DONE", read: true } });

    await logAudit({
      type: "contact.replied",
      message: `Réponse envoyée à ${contact.name} (${contact.email}) depuis la messagerie admin par ${admin.name}`,
      userId: client.id,
      actor: "ADMIN",
      category: "MESSAGES",
      meta: { contactId: contact.id, adminId: admin.id, senderId: admin.id, senderName: admin.name, senderRole: admin.role },
    });

    revalidateAdmin(["/dashboard/admin/messages", "/dashboard/inbox"]);
    return { ok: true, data: { clientEmail: client.email } };
  } catch (error) {
    return actionError(error);
  }
}

/**
 * Envoie un message au client dans la messagerie interne (chat support).
 * L'expéditeur est toujours identifié depuis la session courante
 * (SUPER_ADMIN / MANAGER / SUPPORT / …) et journalisé dans AuditLog.
 */
export async function adminSendClientMessage(input: { userId: string; body: string }): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireRole("messages");

    const body = input.body.trim().slice(0, 4000);
    if (!body) return { ok: false, error: "Message vide" };

    const client = await db.user.findFirst({ where: { id: input.userId, role: "CLIENT" } });
    if (!client) return { ok: false, error: "Client introuvable" };

    const created = await db.message.create({
      data: { userId: client.id, sender: "ADMIN", body, read: false },
    });

    await logAudit({
      type: "message.admin_sent",
      message: `Message envoyé à ${client.name} (${client.email}) par ${admin.name} (${ROLE_LABELS[admin.role as Role]})`,
      userId: client.id,
      actor: "ADMIN",
      category: "MESSAGES",
      meta: {
        messageId: created.id,
        senderId: admin.id, // expéditeur récupéré depuis la session courante
        senderName: admin.name,
        senderRole: admin.role,
        length: body.length,
      },
    });

    revalidateAdmin(["/dashboard/admin/messages", "/dashboard/inbox"]);
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return actionError(error);
  }
}

/** Marque la conversation d'un client comme lue (côté équipe). */
export async function adminMarkConversationRead(input: { userId: string }): Promise<ActionResult> {
  try {
    await requireRole("messages");
    await db.message.updateMany({
      where: { userId: input.userId, sender: "CLIENT", read: false },
      data: { read: true },
    });
    revalidateAdmin(["/dashboard/admin/messages"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

// ---------- Relances prospects (assistance IA Groq) ----------

export interface RelanceInput {
  channel: RelanceChannel;
  /** Devis du simulateur / formulaires packs. */
  quoteId?: string;
  /** Demande de contact /contact. */
  contactId?: string;
  /** Message final (rédigé ou généré par l'IA Groq). */
  message: string;
  /** Ton utilisé : cordial | urgent | commercial. */
  tone?: string;
  /** Numéro WhatsApp corrigé dans la modale (sinon valeur en base). */
  whatsappOverride?: string;
  /** E-mail corrigé dans la modale (sinon valeur en base). */
  emailOverride?: string;
}

/**
 * Envoie une relance professionnelle à un prospect :
 * - CLIENT_SPACE : message persisté dans `Message` (compte client créé
 *   automatiquement si nécessaire) + devis/contact avancé dans son cycle.
 * - WHATSAPP : renvoie l'URL https://wa.me/… pré-remplie à ouvrir.
 * - EMAIL : renvoie le lien mailto pré-rempli.
 * Dans tous les cas la relance est enregistrée dans AuditLog.
 */
export async function sendRelance(input: RelanceInput): Promise<ActionResult<{
  channel: RelanceChannel;
  waUrl?: string;
  mailUrl?: string;
  clientEmail?: string;
  clientCreated?: boolean;
}>> {
  try {
    const admin = await requireRole("messages");

    const channel = input.channel as RelanceChannel;
    if (!RELANCE_CHANNELS.includes(channel)) return { ok: false, error: "Canal de relance invalide" };

    const message = input.message.trim().slice(0, 4000);
    if (!message) return { ok: false, error: "Le message de relance ne peut pas être vide" };
    if (!input.quoteId && !input.contactId) {
      return { ok: false, error: "Cible de relance introuvable" };
    }

    let prospectName = "";
    let prospectEmail = "";
    let prospectPhone: string | null = null;
    let reference = "";
    let clientCreated = false;
    let clientEmail: string | undefined;
    let waUrl: string | undefined;
    let mailUrl: string | undefined;
    let targetUserId: string | null = null;

    if (input.quoteId) {
      const quote = await db.quoteRequest.findUnique({ where: { id: input.quoteId } });
      if (!quote) return { ok: false, error: "Demande de devis introuvable" };

      prospectName = quote.name;
      prospectEmail = quote.email;
      prospectPhone = quote.whatsapp;
      reference = quote.reference ?? "sur mesure";

      // Cycle de vie : toute relance fait passer un devis NEW en CONTACTED.
      if (quote.status === "NEW") {
        await db.quoteRequest.update({ where: { id: quote.id }, data: { status: "CONTACTED" } });
      }
    } else if (input.contactId) {
      const contact = await db.contactMessage.findUnique({ where: { id: input.contactId } });
      if (!contact) return { ok: false, error: "Demande de contact introuvable" };

      prospectName = contact.name;
      prospectEmail = contact.email;
      prospectPhone = contact.whatsapp;
      reference = contact.projectType;

      if (contact.status === "NEW") {
        await db.contactMessage.update({ where: { id: contact.id }, data: { status: "IN_PROGRESS", read: true } });
      }
    }

    if (channel === "WHATSAPP") {
      waUrl = waMeUrl(input.whatsappOverride?.trim() || prospectPhone, message) ?? undefined;
      if (!waUrl) {
        return { ok: false, error: "Numéro WhatsApp indisponible pour ce prospect — utilisez l'e-mail" };
      }
    } else if (channel === "EMAIL") {
      mailUrl = mailToUrl(input.emailOverride?.trim() || prospectEmail, `Relance — votre demande ${reference}`, message);
    } else {
      // Espace client : compte réutilisé ou créé automatiquement (mot de passe
      // temporaire aléatoire haché, jamais communiqué — réinitialisation possible).
      const email = prospectEmail.toLowerCase().trim();
      let client = await db.user.findFirst({ where: { email } });
      if (!client) {
        client = await db.user.create({
          data: {
            name: prospectName.trim() || email,
            email,
            passwordHash: await bcrypt.hash(crypto.randomUUID(), 10),
            role: "CLIENT",
            phone: prospectPhone,
          },
        });
        clientCreated = true;
      }
      targetUserId = client.id;
      clientEmail = client.email;

      await db.message.create({
        data: { userId: client.id, sender: "ADMIN", body: message, read: false },
      });
    }

    await logAudit({
      type: "relance.sent",
      message: `Relance ${channel.toLowerCase()} envoyée à ${prospectName} (${prospectEmail}) — demande ${reference} — par ${admin.name}`,
      userId: targetUserId ?? admin.id,
      actor: "ADMIN",
      category: input.quoteId ? "BILLING" : "MESSAGES",
      meta: {
        channel,
        tone: input.tone ?? "cordial",
        quoteId: input.quoteId ?? null,
        contactId: input.contactId ?? null,
        adminId: admin.id,
        senderId: admin.id,
        clientCreated,
        aiAssisted: input.tone !== undefined,
      },
    });

    revalidateAdmin(["/dashboard/admin/billing", "/dashboard/admin/messages", "/dashboard/inbox"]);
    return { ok: true, data: { channel, waUrl, mailUrl, clientEmail, clientCreated } };
  } catch (error) {
    return actionError(error);
  }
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
export async function createDelivery(input: DeliveryInput): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireRole("deliveries");

    const client = await db.user.findFirst({ where: { id: input.clientId, role: "CLIENT" } });
    if (!client) return { ok: false, error: "Client introuvable — sélectionnez un compte client" };

    const created = await db.delivery.create({
      data: {
        ...deliveryData(input),
        deliveredAt: input.stage === "DELIVERED" ? new Date() : null,
      },
    });

    await logAudit({
      type: "delivery.created",
      message: `Livrable « ${created.title} » créé pour ${client.name} — étape ${created.stage} (par ${admin.name})`,
      userId: client.id,
      actor: "ADMIN",
      category: "DELIVERIES",
      meta: { deliveryId: created.id, stage: created.stage, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/deliveries", "/dashboard/invoices"]);
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return actionError(error);
  }
}

/** Met à jour une livraison (étape, liens, clés, documentation, validation client). */
export async function updateDelivery(
  input: DeliveryInput & { id: string; clientValidated?: boolean }
): Promise<ActionResult> {
  try {
    const admin = await requireRole("deliveries");

    const existing = await db.delivery.findUnique({ where: { id: input.id } });
    if (!existing) return { ok: false, error: "Livrable introuvable" };

    const data = { ...deliveryData(input) } as Record<string, unknown>;
    if (typeof input.clientValidated === "boolean") data.clientValidated = input.clientValidated;
    if (input.stage === "DELIVERED" && !existing.deliveredAt) data.deliveredAt = new Date();

    await db.delivery.update({ where: { id: existing.id }, data });

    const stageChanged = existing.stage !== input.stage;
    if (stageChanged || typeof input.clientValidated === "boolean") {
      await logAudit({
        type: "delivery.updated",
        message: stageChanged
          ? `Livrable « ${existing.title} » : ${existing.stage} → ${input.stage} (par ${admin.name})`
          : `Livrable « ${existing.title} » : validation client ${input.clientValidated ? "accordée" : "retirée"} (par ${admin.name})`,
        userId: existing.clientId,
        actor: "ADMIN",
        category: "DELIVERIES",
        meta: { deliveryId: existing.id, stage: input.stage, adminId: admin.id },
      });
    }

    revalidateAdmin(["/dashboard/admin/deliveries"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Change uniquement l'étape du pipeline (boutons du Kanban). */
export async function moveDeliveryStage(input: { id: string; stage: string }): Promise<ActionResult> {
  try {
    const admin = await requireRole("deliveries");

    const stage = input.stage as (typeof DELIVERY_STAGES)[number];
    if (!DELIVERY_STAGES.includes(stage)) return { ok: false, error: "Étape de pipeline invalide" };

    const existing = await db.delivery.findUnique({ where: { id: input.id } });
    if (!existing) return { ok: false, error: "Livrable introuvable" };

    await db.delivery.update({
      where: { id: existing.id },
      data: { stage, deliveredAt: stage === "DELIVERED" ? (existing.deliveredAt ?? new Date()) : existing.deliveredAt },
    });

    await logAudit({
      type: "delivery.stage_moved",
      message: `Livrable « ${existing.title} » : ${existing.stage} → ${stage} (par ${admin.name})`,
      userId: existing.clientId,
      actor: "ADMIN",
      category: "DELIVERIES",
      meta: { deliveryId: existing.id, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/deliveries"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Supprime une livraison du pipeline. */
export async function deleteDelivery(input: { id: string }): Promise<ActionResult> {
  try {
    const admin = await requireRole("deliveries");

    const existing = await db.delivery.findUnique({ where: { id: input.id } });
    if (!existing) return { ok: false, error: "Livrable introuvable" };

    await db.delivery.delete({ where: { id: existing.id } });

    await logAudit({
      type: "delivery.deleted",
      message: `Livrable « ${existing.title} » supprimé du pipeline par ${admin.name}`,
      userId: admin.id,
      actor: "ADMIN",
      category: "DELIVERIES",
      severity: "WARNING",
      meta: { deliveryId: existing.id, adminId: admin.id },
    });

    revalidateAdmin(["/dashboard/admin/deliveries"]);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}
