// ============================================================
// CLÉMENT LABS — Copilote IA du dashboard (/api/ai/dashboard-copilot)
// ------------------------------------------------------------
// Assistant conversationnel disponible sur TOUTES les pages du
// dashboard (Admin et Client) via DashboardAiCopilot.tsx.
// Moteur : EXCLUSIVEMENT Groq (groq-sdk, GROQ_API_KEY) — modèle
// openai/gpt-oss-120b, secours qwen/qwen3.8-27b puis openai/gpt-oss-20b.
// Cloisonnement : le contexte injecté est extrait de Neon selon
// le rôle authentifié — un CLIENT ne voit JAMAIS les données
// d'un autre client ni les indicateurs internes de l'équipe.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole, ROLE_LABELS, type Role } from "@/lib/rbac";
import { formatMoney } from "@/lib/utils";

export const runtime = "nodejs";

// Modèles de production Groq (2025+) : principal openai/gpt-oss-120b,
// secours rapide qwen/qwen3.8-27b puis openai/gpt-oss-20b — cascade
// automatique si un modèle est indisponible.
const MODEL_PRIMARY = "openai/gpt-oss-120b";
const MODEL_FALLBACKS = ["qwen/qwen3.8-27b", "openai/gpt-oss-20b"];

interface CopilotBody {
  message?: unknown;
  history?: unknown;
}

/** Historique nettoyé : rôles valides, contenus non vides, 8 derniers tours. */
function sanitizeHistory(raw: unknown): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is { role: string; content: string } =>
        m !== null && typeof m === "object" &&
        ("role" in m) && ("content" in m) &&
        typeof (m as { content: unknown }).content === "string",
    )
    .map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content.trim().slice(0, 1500),
    }))
    .filter((m) => m.content.length > 0)
    .slice(-8);
}

/** Contexte temps réel de l'équipe (résumé chiffré du Centre de Commandement). */
async function buildStaffContext(): Promise<string> {
  const since14d = new Date();
  since14d.setDate(since14d.getDate() - 14);

  const [revenue, pendingInvoices, newQuotes, contactedQuotes, unreadMessages, lateDeliveries, recentIssues] =
    await Promise.all([
      db.transaction.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true }, _count: true }),
      db.invoice.aggregate({ where: { status: "PENDING" }, _sum: { amount: true }, _count: true }),
      db.quoteRequest.count({ where: { status: "NEW" } }),
      db.quoteRequest.count({ where: { status: "CONTACTED" } }),
      db.message.count({ where: { sender: "CLIENT", read: false } }),
      db.delivery.count({ where: { stage: { not: "DELIVERED" }, createdAt: { lt: since14d } } }),
      db.auditLog.findMany({
        where: { severity: { in: ["WARNING", "ERROR"] } },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { type: true, message: true, severity: true },
      }),
    ]);

  const lines = [
    `Revenus SasPay encaissés (total historique) : ${formatMoney(revenue._sum.amount ?? 0, "FCFA")} sur ${revenue._count} transaction(s) réussie(s).`,
    `Factures en attente de paiement : ${pendingInvoices._count} pour un total de ${formatMoney(pendingInvoices._sum.amount ?? 0, "FCFA")}.`,
    `Devis à traiter : ${newQuotes} nouveau(x) + ${contactedQuotes} relancé(s) sans conversion.`,
    `Messages clients non lus : ${unreadMessages}.`,
    `Livraisons sans passage en DELIVERED depuis plus de 14 jours : ${lateDeliveries}.`,
  ];
  if (recentIssues.length > 0) {
    lines.push(
      "Derniers événements d'audit WARNINGS/ERRORS : " +
        recentIssues.map((l) => `${l.severity} ${l.type} (${l.message.slice(0, 120)})`).join(" ; "),
    );
  }
  return lines.join("\n");
}

/** Contexte temps réel du client (strictement son propre périmètre). */
async function buildClientContext(userId: string): Promise<string> {
  const [workflows, pendingInvoices, deliveries, account] = await Promise.all([
    db.workflow.findMany({
      where: { userId },
      select: { name: true, channel: true, status: true },
      take: 10,
    }),
    db.invoice.findMany({
      where: { userId, status: "PENDING" },
      select: { number: true, amount: true, currency: true, dueDate: true },
      take: 10,
    }),
    db.delivery.findMany({
      where: { clientId: userId },
      orderBy: { updatedAt: "desc" },
      select: { title: true, stage: true, clientValidated: true },
      take: 6,
    }),
    db.user.findUnique({
      where: { id: userId },
      select: { creditsTotal: true, creditsUsed: true, planType: true },
    }),
  ]);

  const creditsLeft = (account?.creditsTotal ?? 0) - (account?.creditsUsed ?? 0);
  const lines = [
    `Automatisations enregistrées : ${workflows.length} — ${
      workflows.map((w) => `${w.name} (${w.channel}, ${w.status})`).join(" ; ") || "aucune"
    }.`,
    `Crédits IA : ${creditsLeft} restant(s) sur ${account?.creditsTotal ?? 0} (consommés : ${account?.creditsUsed ?? 0}).`,
    `Factures en attente : ${
      pendingInvoices.length > 0
        ? pendingInvoices.map((i) => `${i.number} — ${formatMoney(i.amount, i.currency as "FCFA")}`).join(" ; ")
        : "aucune"
    }.`,
    `Livrables récents : ${
      deliveries.map((d) => `${d.title} (${d.stage}${d.clientValidated ? ", validé" : ""})`).join(" ; ") || "aucun"
    }.`,
  ];
  return lines.join("\n");
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Copilote IA indisponible" }, { status: 503 });
  }

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  let body: CopilotBody;
  try {
    body = (await request.json()) as CopilotBody;
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
  if (!message) return NextResponse.json({ error: "Message vide" }, { status: 400 });

  const isStaff = isAdminRole(user.role);

  // Contexte temps réel extrait de Neon, cloisonné au périmètre du rôle.
  let context: string;
  try {
    context = isStaff ? await buildStaffContext() : await buildClientContext(user.id);
  } catch (error) {
    console.error("[copilot] contexte indisponible :", error instanceof Error ? error.message : error);
    context = "Contexte temps réel temporairement indisponible — réponds sans chiffrer et invite à réessayer.";
  }

  const systemPrompt = [
    "Tu es l'Assistant IA officiel du dashboard Clément Labs (fondé par Clément Kouton).",
    isStaff
      ? `Tu t'adresses à un membre de l'équipe (${ROLE_LABELS[user.role as Role]}) : analyse des revenus SasPay, factures, devis, livraisons et logs système.`
      : "Tu t'adresses à un client : ses automatisations, ses crédits IA, ses factures et ses livrables uniquement.",
    "Règles impératives :",
    "- Réponds en français, ton professionnel et direct.",
    "- Appuie-toi UNIQUEMENT sur le contexte temps réel fourni ci-dessous — n'invente JAMAIS un chiffre, un nom ou une date absent du contexte.",
    "- Réponses concises (2 à 6 phrases ou une courte liste), markdown léger autorisé (**gras**, listes « - », aucun tableau).",
    "- Si l'information est absente du contexte, dis-le et propose l'action à faire (ex. : consulter la page dédiée).",
    "- Paiements : SasPay exclusivement ; IA : Groq exclusivement.",
    "",
    `Utilisateur : ${user.name} (${user.email}) — rôle ${ROLE_LABELS[user.role as Role]}.`,
    "",
    "CONTEXTE TEMPS RÉEL :",
    context,
  ].join("\n");

  const groq = new Groq({ apiKey });
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...sanitizeHistory(body.history),
    { role: "user" as const, content: message },
  ];

  for (const model of [MODEL_PRIMARY, ...MODEL_FALLBACKS]) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 700,
      });
      const reply = completion.choices[0]?.message?.content?.trim();
      if (reply) {
        return NextResponse.json({ reply, model });
      }
    } catch (error) {
      console.error(
        `[copilot] échec Groq (${model}) :`,
        error instanceof Error ? error.message : error
      );
    }
  }

  return NextResponse.json({ error: "Le copilote IA n'a pas pu répondre — réessayez" }, { status: 502 });
}
