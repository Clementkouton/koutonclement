import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { buildQuoteReference, computeQuoteFcfa } from "@/lib/quote-config";

// ---------- Mode simulateur (/devis) ----------
const simulatorSchema = z.object({
  mode: z.literal("simulator"),
  name: z.string().min(2, "Votre nom complet est requis").max(120),
  company: z.string().max(120).optional().or(z.literal("")),
  email: z.string().email("Adresse e-mail professionnelle invalide"),
  whatsapp: z
    .string()
    .regex(/^\+?[0-9][0-9\s.-]{7,20}$/, "Numéro WhatsApp invalide — format international attendu (+229 …)")
    .optional()
    .or(z.literal("")),
  poles: z.array(z.string()).min(1, "Sélectionnez au moins un pôle de projet"),
  options: z.array(z.string()).default([]),
  urgency: z.string().default("standard"),
  currency: z.enum(["FCFA", "USD", "EUR"]).default("FCFA"),
  message: z.string().min(10, "Décrivez votre besoin en quelques mots (10 caractères minimum)").max(6000),
});

// ---------- Formulaire legacy (cartes tarifaires /contact) ----------
const legacySchema = z.object({
  name: z.string().min(2, "Votre nom est requis"),
  email: z.string().email("Adresse e-mail invalide"),
  plan: z.enum(["STARTER", "AUTOMATION", "SAAS_ON_DEMAND"]),
  currency: z.enum(["FCFA", "USD", "EUR"]).default("FCFA"),
  message: z.string().optional(),
});

/**
 * POST /api/quotes — enregistre une demande de devis.
 * Deux formats acceptés : `mode: "simulator"` (page /devis, estimation
 * recalculée côté serveur depuis la configuration canonique — les montants
 * du client ne sont jamais cru) ou l'ancien format `plan` des cartes
 * tarifaires, maintenu pour compatibilité.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const isSimulator = (body as { mode?: string })?.mode === "simulator";
    const parsed = (isSimulator ? simulatorSchema : legacySchema).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Requête invalide" },
        { status: 400 }
      );
    }

    // ---------- Simulateur : estimation serveur + référence unique ----------
    if (isSimulator) {
      const { name, company, email, whatsapp, poles, options, urgency, currency, message } =
        parsed.data as z.infer<typeof simulatorSchema>;

      const estimation = computeQuoteFcfa(poles, options, urgency);
      if (estimation.poles.length === 0) {
        return NextResponse.json(
          { error: "Pôles inconnus — rechargez la page et reconfigurez votre projet" },
          { status: 400 }
        );
      }

      // Référence DEV-2026-XXXX : régénération en cas de collision (très improbable).
      let reference = buildQuoteReference();
      for (let attempt = 0; attempt < 6; attempt += 1) {
        const exists = await db.quoteRequest.count({ where: { reference } });
        if (exists === 0) break;
        reference = buildQuoteReference();
      }

      const created = await db.quoteRequest.create({
        data: {
          reference,
          name: name.trim(),
          company: company?.trim() || null,
          email: email.toLowerCase().trim(),
          whatsapp: whatsapp?.trim() || null,
          poles: estimation.poles.map((p) => ({ id: p.id, label: p.label, base: p.base })),
          options: estimation.options.map((o) => ({ id: o.id, label: o.label, price: o.price })),
          urgency: estimation.urgency.id,
          estMin: estimation.estMin,
          estMax: estimation.estMax,
          currency,
          message: message.trim(),
          status: "NEW",
        },
      });

      return NextResponse.json({
        ok: true,
        reference: created.reference,
        estMin: estimation.estMin,
        estMax: estimation.estMax,
        delayLabel: estimation.delayLabel,
        currency,
        poles: estimation.poles.map((p) => p.label),
        options: estimation.options.map((o) => o.label),
        urgencyLabel: estimation.urgency.label,
        message:
          "Demande enregistrée ! Votre devis détaillé arrive sous 24h ouvrées — paiement échelonné possible via SasPay (Mobile Money, carte bancaire) ou virement.",
      });
    }

    // ---------- Legacy : cartes tarifaires ----------
    const { name, email, plan, currency, message } = parsed.data as z.infer<typeof legacySchema>;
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
        "Demande enregistrée ! Vous recevez une réponse sous 24h ouvrées — le règlement se fait via SasPay (Mobile Money MTN / Moov / Celtiis, carte bancaire ou crypto).",
    });
  } catch (error) {
    console.error("[quotes] enregistrement impossible :", error);
    return NextResponse.json(
      {
        error:
          "La base de données est momentanément indisponible — réessayez dans quelques instants ou écrivez directement sur WhatsApp.",
      },
      { status: 503 }
    );
  }
}
