import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const contactSchema = z.object({
  name: z.string().min(2, "Votre nom est requis"),
  email: z.string().email("Adresse e-mail invalide"),
  whatsapp: z.string().optional(),
  projectType: z.string().min(1, "Sélectionnez un type de projet"),
  budget: z.string().optional(),
  message: z.string().min(10, "Décrivez votre besoin en 10 caractères minimum"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Requête invalide" },
        { status: 400 }
      );
    }

    const { name, email, whatsapp, projectType, budget, message } = parsed.data;

    await db.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        whatsapp: whatsapp?.trim() || null,
        projectType,
        budget: budget || null,
        message: message.trim(),
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Message bien reçu ! Clément vous répond sous 24h ouvrées.",
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur — réessayez ou écrivez directement sur WhatsApp" },
      { status: 500 }
    );
  }
}
