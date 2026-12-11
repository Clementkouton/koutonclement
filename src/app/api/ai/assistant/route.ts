// ============================================================
// CLÉMENT LABS — Assistant IA serveur (/api/ai/assistant)
// ------------------------------------------------------------
// Rédaction de relances professionnelles pour le dashboard admin
// (RelanceDialog). Moteur : EXCLUSIVEMENT Groq (groq-sdk,
// GROQ_API_KEY) — modèle openai/gpt-oss-120b, secours qwen/qwen3.8-27b
// puis openai/gpt-oss-20b (toujours côté Groq).
// Sécurité : session équipe obligatoire (capacité « messages »),
// entrées validées et bornées, aucun détail interne exposé.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { getCurrentUser } from "@/lib/auth";
import { can, isAdminRole, type Role } from "@/lib/rbac";

export const runtime = "nodejs";

// Modèles de production Groq (2025+) : principal openai/gpt-oss-120b,
// secours rapide qwen/qwen3.8-27b puis openai/gpt-oss-20b — cascade
// automatique si un modèle est indisponible.
const MODEL_PRIMARY = "openai/gpt-oss-120b";
const MODEL_FALLBACKS = ["qwen/qwen3.8-27b", "openai/gpt-oss-20b"];

const TONES = ["cordial", "urgent", "commercial"] as const;
const CHANNELS = ["WHATSAPP", "EMAIL", "CLIENT_SPACE"] as const;
type Tone = (typeof TONES)[number];
type Channel = (typeof CHANNELS)[number];

const TONE_INSTRUCTIONS: Record<Tone, string> = {
  cordial:
    "Ton cordial et conseiller : chaleureux, orienté aide, rappelle la disponibilité de Clément Labs et valorise la suite du projet. Aucune pression.",
  urgent:
    "Ton urgent et professionnel : disponibilité limitée signalée clairement (planning qui se remplit), incitation à confirmer rapidement, sans agressivité ni fausse urgence mensongère.",
  commercial:
    "Ton commercial : met en avant la valeur (automatisation, gains de temps, retour sur investissement) et propose une prochaine étape concrète (appel, finalisation du devis, lien de paiement SasPay).",
};

const CHANNEL_INSTRUCTIONS: Record<Channel, string> = {
  WHATSAPP: "Message court pour WhatsApp : 3 à 6 phrases maximum, paragraphe compact, pas de markdown, signature « Clément Labs ».",
  EMAIL: "Message pour un e-mail professionnel : salutation, corps structuré (2 à 4 paragraphes courts), formule de politesse, signature « Clément Kouton — Clément Labs ».",
  CLIENT_SPACE:
    "Message déposé dans l'espace client (messagerie interne) : salutation personnalisée, corps direct et rassurant, invitation à répondre directement dans la messagerie, signature « Clément Labs ».",
};

interface AssistantBody {
  kind?: unknown;
  name?: unknown;
  email?: unknown;
  whatsapp?: unknown;
  reference?: unknown;
  subject?: unknown;
  context?: unknown;
  tone?: unknown;
  channel?: unknown;
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function buildPrompt(input: {
  name: string;
  email: string;
  whatsapp: string;
  reference: string;
  subject: string;
  context: string;
  tone: Tone;
  channel: Channel;
}): string {
  return [
    `Destinataire : ${input.name || "prospect"}${input.email ? ` <${input.email}>` : ""}${
      input.whatsapp ? ` — WhatsApp : ${input.whatsapp}` : ""
    }`,
    input.reference ? `Référence de la demande : ${input.reference}` : "",
    input.subject ? `Objet / configuration demandée : ${input.subject}` : "",
    input.context ? `Contexte supplémentaire : ${input.context}` : "",
    `Canal d'envoi : ${input.channel}`,
    `Ton imposé : ${input.tone} — ${TONE_INSTRUCTIONS[input.tone]}`,
    `Format imposé : ${CHANNEL_INSTRUCTIONS[input.channel]}`,
    "",
    "Rédige uniquement le corps du message final, prêt à envoyer. N'invente JAMAIS de prix, remise, délai, garantie ou engagement qui ne figure pas dans le contexte. Ne pose pas de questions hors sujet. N'ajoute aucun commentaire méta ni titre.",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Assistant IA indisponible" }, { status: 503 });
  }

  // Session équipe avec la capacité messagerie uniquement.
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  if (!isAdminRole(user.role) || !can(user.role as Role, "messages")) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  let body: AssistantBody;
  try {
    body = (await request.json()) as AssistantBody;
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  if (body.kind !== "relance") {
    return NextResponse.json({ error: "Type d'assistance inconnu" }, { status: 400 });
  }

  const tone = TONES.includes(body.tone as Tone) ? (body.tone as Tone) : "cordial";
  const channel = CHANNELS.includes(body.channel as Channel) ? (body.channel as Channel) : "CLIENT_SPACE";

  const input = {
    name: str(body.name, 120),
    email: str(body.email, 160),
    whatsapp: str(body.whatsapp, 40),
    reference: str(body.reference, 80),
    subject: str(body.subject, 300),
    context: str(body.context, 1500),
    tone,
    channel,
  };

  const groq = new Groq({ apiKey });
  const messages = [
    {
      role: "system" as const,
      content:
        "Tu es l'assistant de rédaction commerciale de Clément Labs (entreprise de Clément Kouton, ingénieur logiciel au Bénin — automatisation IA, SaaS, assistants virtuels). Tu rédiges des messages de relance professionnels, persuasifs et honnêtes, toujours en français. Tu ne promets jamais un prix, une remise ou un délai absent du contexte fourni.",
    },
    { role: "user" as const, content: buildPrompt(input) },
  ];

  for (const model of [MODEL_PRIMARY, ...MODEL_FALLBACKS]) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages,
        temperature: input.tone === "urgent" ? 0.5 : 0.65,
        max_tokens: 600,
      });
      const reply = completion.choices[0]?.message?.content?.trim();
      if (reply) {
        return NextResponse.json({ message: reply.slice(0, 4000), model });
      }
    } catch (error) {
      console.error(
        `[assistant] échec Groq (${model}) :`,
        error instanceof Error ? error.message : error
      );
    }
  }

  return NextResponse.json({ error: "L'assistant IA n'a pas pu rédiger le message — réessayez" }, { status: 502 });
}
