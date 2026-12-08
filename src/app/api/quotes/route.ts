import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const quoteSchema = z.object({
  name: z.string().min(2, "Votre nom est requis"),
  email: z.string().email("Adresse e-mail invalide"),
  plan: z.enum(["STARTER", "AUTOMATION", "SAAS_ON_DEMAND"]),
  currency: z.enum(["FCFA", "USD", "EUR"]).default("FCFA"),
  message: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Requête invalide" },
        { status: 400 }
      );
    }

    const { name, email, plan, currency, message } = parsed.data;

    await db.quoteRequest.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        plan,
        currency,
        message: message?.trim() || null,
      },
    });

    return NextResponse.json({
      ok: true,
      message:
        "Demande enregistrée ! Vous recevrez une réponse sous 24h ouvrées — le règlement se fait via SasPay (Mobile Money MTN / Moov / Celtiis, carte bancaire ou crypto).",
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur — réessayez" }, { status: 500 });
  }
}
