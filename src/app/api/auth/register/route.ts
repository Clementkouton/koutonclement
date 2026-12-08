import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2, "Nom complet requis (2 caractères minimum)"),
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(8, "Mot de passe de 8 caractères minimum"),
  company: z.string().optional(),
  // Plan éventuellement choisi depuis la page /services
  plan: z.enum(["STARTER", "AUTOMATION", "SAAS_ON_DEMAND"]).optional(),
  currency: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Requête invalide" },
        { status: 400 }
      );
    }
    const { name, email, password, company, plan, currency } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await db.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "Un compte existe déjà avec cet e-mail — connectez-vous" },
        { status: 409 }
      );
    }

    // Module « inscriptions publiques » : pilotable depuis /dashboard/admin/system.
    const config = await db.systemConfig.findUnique({ where: { id: "platform" } }).catch(() => null);
    if (config && !config.allowRegistrations) {
      return NextResponse.json(
        { error: "Les inscriptions publiques sont momentanément désactivées — contactez Clément Labs directement." },
        { status: 403 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        company: company?.trim() || null,
        // Souscription depuis /services : plan en attente de règlement SasPay.
        // Les crédits ne sont octroyés qu'à la confirmation du paiement
        // (settlement atomique — jamais de crédits gratuits avant paiement).
        planType: plan ?? null,
        planStatus: plan ? "pending_payment" : null,
        creditsTotal: 0,
        creditsUsed: 0,
      },
    });

    // Enregistrement de la demande de devis/abonnement pour le suivi admin
    if (plan) {
      await db.quoteRequest.create({
        data: {
          name: user.name,
          email: user.email,
          plan,
          currency: currency ?? "FCFA",
          message: "Souscription depuis la page Services & Tarifs",
        },
      });
    }

    await createSessionCookie({ sub: user.id, email: user.email, name: user.name, role: user.role });

    // Paiement du pack via SasPay depuis l'espace client (Mobile Money,
    // carte bancaire ou crypto) — le PaymentDialog est préselectionné
    // sur le plan choisi ; aucune passerelle tierce n'est utilisée.
    const redirect = plan ? `/dashboard/wallets?plan=${plan}` : "/dashboard?welcome=1";

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      redirect,
      planPending: Boolean(plan),
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur — réessayez" }, { status: 500 });
  }
}
