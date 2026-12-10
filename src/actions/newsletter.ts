"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { newsletterSchema, flattenZodErrors } from "@/lib/validators";
import { rateLimit, clientKeyFromParts } from "@/lib/rate-limit";
import { type NewsletterState } from "@/actions/types";

export async function subscribeToNewsletter(
  _prevState: NewsletterState,
  formData: FormData
): Promise<NewsletterState> {
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const limit = rateLimit(clientKeyFromParts(["newsletter", ip]), 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Trop d'inscriptions depuis votre connexion. Réessayez dans ${limit.retryAfterSeconds} secondes.`,
    };
  }

  const parsed = newsletterSchema.safeParse({ email: String(formData.get("email") ?? "").trim() });
  if (!parsed.success) {
    return {
      status: "error",
      message: flattenZodErrors(parsed.error).email ?? "Adresse email invalide.",
    };
  }

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email.toLowerCase() },
      update: {},
      create: { email: parsed.data.email.toLowerCase() },
    });
  } catch {
    return {
      status: "error",
      message: "Erreur serveur. Réessayez dans quelques instants.",
    };
  }

  return {
    status: "success",
    message: "Inscription confirmée ! Vous recevrez chaque mois nos guides et analyses IA.",
  };
}
