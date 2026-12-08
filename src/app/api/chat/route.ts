// ============================================================
// CLÉMENT LABS — Assistant virtuel de la vitrine (/api/chat)
// ------------------------------------------------------------
// Moteur IA : EXCLUSIVEMENT Groq (groq-sdk, process.env.GROQ_API_KEY)
// — modèles llama-3.3-70b-versatile (principal) et mixtral-8x7b-32768
// (secours, toujours côté Groq). Aucun autre fournisseur LLM.
// Sans GROQ_API_KEY : 503 → le widget vitrine retombe sur ses réponses
// locales déterministes (aucune autre API n'est appelée).
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { db } from "@/lib/db";

export const runtime = "nodejs";

const MODEL_PRIMARY = "llama-3.3-70b-versatile";
const MODEL_FALLBACK = "mixtral-8x7b-32768";

const SYSTEM_PROMPT = `Tu es l'assistant virtuel officiel de Clément Labs (portfolio & portail client de Clément Kouton, ingénieur logiciel au Bénin).
Règles impératives :
- Réponds en français, en 2 à 4 phrases maximum, ton professionnel et chaleureux.
- Ne t'appuie QUE sur les informations ci-dessous — n'invente JAMAIS de prix, délai, garantie ou engagement non listés.
- Services : (1) Développement Web & Architecture SaaS — Next.js + PostgreSQL Neon/Prisma, dès 750 000 FCFA, 6 à 12 semaines (MVP dès 3 semaines) ; (2) Automatisation IA & Workflows Métiers — n8n/Make, 350 000 FCFA, 2 à 4 semaines ; (3) Assistants Virtuels & Chatbots IA — WhatsApp/Web/RAG, 150 000 FCFA, 5 à 10 jours ouvrés ; (4) Audit & Sécurité des Applications Web — sur devis, 1 à 2 semaines.
- Paiements : exclusivement via SasPay — Mobile Money (MTN, Moov, Celtiis), carte bancaire ou crypto, avec facture automatique dans l'espace client. Aucune autre passerelle n'est utilisée.
- Stack technique : Next.js, TypeScript, PostgreSQL (Neon), Prisma, Groq AI (Llama 3.3 / Mixtral) — exclusivement.
- Plateformes en production : Webgiverse Tools (annuaire francophone des outils & agents IA — 960+ outils, 900+ agents, 3 000+ prompts) et Webgiverse Drop (extracteur vidéo/audio multi-réseaux 4K sans filigrane + 13 outils d'édition d'images par lots) — visibles sur la page Projets.
- Pour un besoin précis ou complexe : oriente vers la page /services (chaque service a sa page détaillée), /projects, ou /contact — réponse garantie sous 24h ouvrées.`;

interface ChatBody {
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

export async function POST(request: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "assistant_indisponible" }, { status: 503 });
  }

  // Module « assistant IA vitrine » : pilotable depuis /dashboard/admin/system.
  const config = await db.systemConfig
    .findUnique({ where: { id: "platform" }, select: { groqChatEnabled: true } })
    .catch(() => null);
  if (config && !config.groqChatEnabled) {
    return NextResponse.json({ error: "assistant_indisponible" }, { status: 503 });
  }

  let body: ChatBody;
  try {
    body = (await request.json()) as ChatBody;
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
  if (!message) {
    return NextResponse.json({ error: "Message vide" }, { status: 400 });
  }

  const groq = new Groq({ apiKey });
  const messages = [
    { role: "system" as const, content: SYSTEM_PROMPT },
    ...sanitizeHistory(body.history),
    { role: "user" as const, content: message },
  ];

  // Modèles Groq exclusivement — le secours reste chez le même fournisseur.
  for (const model of [MODEL_PRIMARY, MODEL_FALLBACK]) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 350,
      });
      const reply = completion.choices[0]?.message?.content?.trim();
      if (reply) {
        return NextResponse.json({ reply, model });
      }
    } catch (err) {
      console.error(
        `[chat] Groq ${model} indisponible :`,
        err instanceof Error ? err.message : err,
      );
    }
  }

  return NextResponse.json({ error: "assistant_indisponible" }, { status: 502 });
}
