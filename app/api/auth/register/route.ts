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

/** URLs de checkout Chariow par plan (configurables via variables d'environnement). */
function chariowCheckoutUrl(plan: string): string | null {
  const map: Record<string, string | undefined> = {
    STARTER: process.env.NEXT_PUBLIC_CHARIOW_CHECKOUT_STARTER,
    AUTOMATION: process.env.NEXT_PUBLIC_CHARIOW_CHECKOUT_AUTOMATION,
    SAAS_ON_DEMAND: process.env.NEXT_PUBLIC_CHARIOW_CHECKOUT_SAAS,
  };
  return map[plan] ?? null;
}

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

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        company: company?.trim() || null,
        // Souscription depuis /services : plan en attente de paiement Chariow
        planType: plan ?? null,
        planStatus: plan ? "pending_payment" : null,
        creditsTotal: plan === "STARTER" ? 2000 : plan === "AUTOMATION" ? 10000 : 50000,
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

    // Redirection prioritaire vers le checkout Chariow si configuré, sinon dashboard
    const checkout = plan ? chariowCheckoutUrl(plan) : null;

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      redirect: checkout ?? "/dashboard?welcome=1",
      checkoutReady: Boolean(checkout),
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur — réessayez" }, { status: 500 });
  }
}
