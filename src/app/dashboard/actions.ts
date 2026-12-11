"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { requireRole } from "@/lib/rbac-server";
import { PLAN_LABELS } from "@/lib/utils";
import { logAudit } from "@/lib/audit";
import { actionError, type ActionResult } from "@/lib/action-result";
import bcrypt from "bcryptjs";

// ============================================================
// Actions Client + actions financières — Clément Labs
// ------------------------------------------------------------
// Contrat unique : chaque action retourne un objet sérialisable
// { ok: true, data?: T } | { ok: false, error: string } — aucune
// exception brute ne traverse la frontière serveur/client (sinon
// Next.js crashe le rendu Server Components en production).
// Toute action critique écrit dans AuditLog (logAudit).
// ============================================================

/** Envoi d'un message dans la messagerie client (persistance DB). */
export async function sendMessage(body: string): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Non autorisé" };

    const clean = body.trim().slice(0, 4000);
    if (!clean) return { ok: false, error: "Message vide" };

    const created = await db.message.create({
      data: { userId: user.id, sender: "CLIENT", body: clean, read: false },
    });

    await logAudit({
      type: "message.sent",
      message: `Message envoyé au support par ${user.name} (${user.email})`,
      userId: user.id,
      actor: "CLIENT",
      category: "MESSAGES",
      severity: "INFO",
      meta: { messageId: created.id, length: clean.length },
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
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return actionError(error);
  }
}

/** Marque les messages de l'admin comme lus pour le client. */
export async function markAdminMessagesRead(): Promise<ActionResult<{ updated: number }>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Non autorisé" };
    const result = await db.message.updateMany({
      where: { userId: user.id, sender: "ADMIN", read: false },
      data: { read: true },
    });
    return { ok: true, data: { updated: result.count } };
  } catch (error) {
    return actionError(error);
  }
}

/** Mise à jour du profil client. */
export async function updateProfile(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Non autorisé" };

    const name = String(formData.get("name") ?? "").trim();
    const company = String(formData.get("company") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();

    if (name.length < 2) return { ok: false, error: "Nom invalide" };

    await db.user.update({
      where: { id: user.id },
      data: { name, company: company || null, phone: phone || null },
    });

    await logAudit({
      type: "client.profile_updated",
      message: `Profil mis à jour — ${user.name} (${user.email})`,
      userId: user.id,
      actor: "CLIENT",
      category: "CLIENTS",
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Changement de mot de passe sécurisé. */
export async function changePassword(formData: FormData): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Non autorisé" };

    const current = String(formData.get("current") ?? "");
    const next = String(formData.get("next") ?? "");

    if (next.length < 8) {
      return { ok: false, error: "Le nouveau mot de passe doit faire 8 caractères minimum" };
    }

    const valid = await bcrypt.compare(current, user.passwordHash);
    if (!valid) return { ok: false, error: "Mot de passe actuel incorrect" };

    await db.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(next, 10) },
    });

    await logAudit({
      type: "client.password_changed",
      message: `Mot de passe modifié — ${user.name} (${user.email})`,
      userId: user.id,
      actor: "CLIENT",
      category: "AUTH",
    });

    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Création d'une clé API pour le client. */
export async function createApiKey(name: string): Promise<ActionResult<{ key: string }>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Non autorisé" };

    const clean = name.trim().slice(0, 60) || "Nouvelle clé";
    const key = `wg_live_${crypto.randomUUID().replace(/-/g, "").slice(0, 32)}`;

    const created = await db.apiKey.create({
      data: { userId: user.id, name: clean, key },
    });

    await logAudit({
      type: "client.apikey_created",
      message: `Clé API « ${clean} » créée par ${user.name}`,
      userId: user.id,
      actor: "CLIENT",
      category: "CLIENTS",
      meta: { apiKeyId: created.id },
    });

    revalidatePath("/dashboard/settings");
    return { ok: true, data: { key: created.key } };
  } catch (error) {
    return actionError(error);
  }
}

/** Révocation d'une clé API. */
export async function revokeApiKey(id: string): Promise<ActionResult> {
  try {
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Non autorisé" };

    await db.apiKey.deleteMany({ where: { id, userId: user.id } });

    await logAudit({
      type: "client.apikey_revoked",
      message: `Clé API révoquée par ${user.name}`,
      userId: user.id,
      actor: "CLIENT",
      category: "CLIENTS",
      meta: { apiKeyId: id },
    });

    revalidatePath("/dashboard/settings");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

// ---------- Actions ADMIN (RBAC : chaque capacité est vérifiée) ----------

/**
 * Référence de facture unique au format officiel FAC-YYYY-NNNN.
 * Compteur séquentiel avec reprises en cas de course concurrente
 * (contrainte unique `Invoice.number`).
 */
async function nextInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt++) {
    const count = await db.invoice.count();
    const candidate = `FAC-${year}-${String(count + 1 + attempt).padStart(4, "0")}`;
    const exists = await db.invoice.findUnique({ where: { number: candidate }, select: { id: true } });
    if (!exists) return candidate;
  }
  // Filet de sécurité : suffixe horodaté (toujours unique, même format).
  return `FAC-${year}-${String(Date.now()).slice(-4)}${crypto.randomUUID().slice(0, 2).toUpperCase()}`;
}

/** Création d'une facture pour un client. */
export async function adminCreateInvoice(input: {
  userId: string;
  title: string;
  currency: string;
  dueDate: string;
  items: { label: string; qty: number; unitPrice: number }[];
  notes?: string;
}): Promise<ActionResult<{ number: string }>> {
  try {
    const admin = await requireRole("finance");

    const amount = input.items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0);
    if (amount <= 0) return { ok: false, error: "Le total de la facture doit être positif" };
    if (!["FCFA", "USD", "EUR"].includes(input.currency)) {
      return { ok: false, error: "Devise invalide" };
    }

    const client = await db.user.findFirst({ where: { id: input.userId, role: "CLIENT" } });
    if (!client) return { ok: false, error: "Client introuvable" };

    const number = await nextInvoiceNumber();

    await db.invoice.create({
      data: {
        userId: client.id,
        number,
        title: input.title.trim().slice(0, 180),
        amount,
        currency: input.currency,
        status: "PENDING",
        dueDate: new Date(input.dueDate),
        items: input.items,
        notes: input.notes?.trim() || null,
      },
    });

    await logAudit({
      type: "invoice.created",
      message: `Facture ${number} créée pour ${client.name} (${client.email}) — ${Math.round(amount)} ${input.currency} par ${admin.name}`,
      userId: client.id,
      actor: "ADMIN",
      category: "BILLING",
      severity: "INFO",
      meta: { invoiceNumber: number, amount, currency: input.currency, adminId: admin.id },
    });

    revalidatePath("/dashboard/admin/billing");
    revalidatePath("/dashboard/invoices");
    return { ok: true, data: { number } };
  } catch (error) {
    return actionError(error);
  }
}

/** Mise à jour de l'avancement d'un projet client. */
export async function updateProjectProgress(input: {
  projectId: string;
  progress: number;
  status?: "IN_PROGRESS" | "DONE" | "ON_HOLD";
}): Promise<ActionResult> {
  try {
    await requireRole("deliveries");

    const progress = Math.min(100, Math.max(0, Math.round(input.progress)));
    await db.clientProject.update({
      where: { id: input.projectId },
      data: {
        progress,
        status: input.status ?? (progress >= 100 ? "DONE" : "IN_PROGRESS"),
      },
    });

    revalidatePath("/dashboard/admin/deliveries");
    revalidatePath("/dashboard/admin/clients");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Marque un message de contact comme lu. */
export async function markContactMessageRead(id: string): Promise<ActionResult> {
  try {
    await requireRole("messages");
    await db.contactMessage.update({ where: { id }, data: { read: true } });
    revalidatePath("/dashboard/admin/messages");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/** Ajustement du plan / crédits d'un client (usage interne admin). */
export async function adminUpdateCredits(input: { userId: string; creditsTotal: number }): Promise<ActionResult> {
  try {
    const admin = await requireRole("clients_write");
    const client = await db.user.findFirst({ where: { id: input.userId, role: "CLIENT" } });
    if (!client) return { ok: false, error: "Client introuvable" };

    const creditsTotal = Math.max(0, Math.round(input.creditsTotal));
    await db.user.update({
      where: { id: client.id },
      data: { creditsTotal },
    });

    await logAudit({
      type: "client.credits_updated",
      message: `Crédits IA de ${client.name} ajustés : ${client.creditsTotal} → ${creditsTotal} (par ${admin.name})`,
      userId: client.id,
      actor: "ADMIN",
      category: "CLIENTS",
      severity: "WARNING",
      meta: { previous: client.creditsTotal, next: creditsTotal, adminId: admin.id },
    });

    revalidatePath("/dashboard/admin/clients");
    revalidatePath("/dashboard/wallets");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

/**
 * Convertit une demande de devis en facture payable via SasPay, en un clic :
 * - le client est réutilisé s'il existe (même e-mail) ou créé automatiquement
 *   (compte CLIENT, mot de passe temporaire aléatoire haché),
 * - la facture PENDING reprend la configuration détaillée du devis,
 *   référence FAC-YYYY-NNNN et échéance par défaut à +7 jours,
 * - le devis passe en CONVERTED avec l'`invoiceId` rattaché,
 * - le tout est journalisé (AuditLog) dans une transaction atomique.
 */
export async function convertQuoteToInvoice(input: {
  quoteId: string;
  /** Montant confirmé via la modale — sinon estimation basse, sinon 150 000 FCFA. */
  amount?: number;
  /** Échéance ISO — défaut : +7 jours. */
  dueDate?: string;
}): Promise<ActionResult<{
  number: string;
  invoiceId: string;
  clientCreated: boolean;
  clientEmail: string;
  amount: number;
  currency: string;
}>> {
  try {
    const admin = await requireRole("finance");

    const quote = await db.quoteRequest.findUnique({ where: { id: input.quoteId } });
    if (!quote) return { ok: false, error: "Demande de devis introuvable" };
    if (quote.status === "CONVERTED") {
      return { ok: false, error: "Ce devis a déjà été converti en facture" };
    }

    // Montant exact : montant confirmé par l'admin > estimation basse > défaut 150 000 FCFA.
    const defaultAmount =
      quote.estMin != null && quote.estMin > 0
        ? Math.round(quote.estMin)
        : 150000;
    const amount = Math.round(input.amount ?? defaultAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: "Montant de facture invalide — saisissez un montant manuellement" };
    }

    // Échéance : choix de l'admin ou +7 jours ouvrés par défaut.
    const dueDate = input.dueDate
      ? new Date(input.dueDate)
      : (() => {
          const d = new Date();
          d.setDate(d.getDate() + 7);
          return d;
        })();

    // Client existant (e-mail normalisé) sinon création automatique.
    const email = quote.email.toLowerCase().trim();

    // Lignes de facture depuis la configuration du simulateur.
    const poles = (quote.poles as Array<{ label: string; base: number }> | null) ?? [];
    const options = (quote.options as Array<{ label: string; price: number }> | null) ?? [];
    const items = [
      ...poles.map((p) => ({ label: p.label, qty: 1, unitPrice: p.base })),
      ...options.map((o) => ({ label: o.label, qty: 1, unitPrice: o.price })),
    ];
    const configTitle =
      poles.map((p) => p.label).join(" + ") || PLAN_LABELS[quote.plan ?? ""] || "Devis sur mesure";

    // Transaction atomique : compte client + facture + statut du devis.
    const { invoice, clientCreated, clientEmail } = await db.$transaction(async (tx) => {
      let target = await tx.user.findFirst({ where: { email } });
      let created = false;
      if (!target) {
        target = await tx.user.create({
          data: {
            name: quote.name.trim() || email,
            email,
            // Mot de passe aléatoire hashé — jamais communiqué ; réinitialisable.
            passwordHash: await bcrypt.hash(crypto.randomUUID(), 10),
            role: "CLIENT",
            company: quote.company,
            phone: quote.whatsapp,
          },
        });
        created = true;
      }

      const number = await nextInvoiceNumber();

      const inv = await tx.invoice.create({
        data: {
          userId: target.id,
          number,
          title: `Devis ${quote.reference ?? "sur mesure"} — ${configTitle.slice(0, 120)}`,
          amount,
          currency: quote.currency,
          status: "PENDING",
          dueDate,
          items,
          notes: quote.message?.slice(0, 2000) ?? null,
        },
      });

      await tx.quoteRequest.update({
        where: { id: quote.id },
        data: { status: "CONVERTED", invoiceId: inv.id },
      });

      return { invoice: inv, clientCreated: created, clientEmail: target.email };
    });

    await logAudit({
      type: "quote.converted",
      message: `Devis ${quote.reference ?? quote.id} converti en facture ${invoice.number} (${amount} ${quote.currency}) par ${admin.name}`,
      userId: invoice.userId,
      actor: "ADMIN",
      category: "BILLING",
      severity: "INFO",
      meta: {
        quoteId: quote.id,
        invoiceId: invoice.id,
        invoiceNumber: invoice.number,
        amount,
        currency: quote.currency,
        clientCreated,
        adminId: admin.id,
      },
    });

    revalidatePath("/dashboard/admin/billing");
    revalidatePath("/dashboard/invoices");
    return {
      ok: true,
      data: {
        number: invoice.number,
        invoiceId: invoice.id,
        clientCreated,
        clientEmail,
        amount,
        currency: quote.currency,
      },
    };
  } catch (error) {
    return actionError(error);
  }
}
