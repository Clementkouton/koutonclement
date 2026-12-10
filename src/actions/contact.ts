"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { leadRequestSchema, flattenZodErrors, type LeadRequestInput } from "@/lib/validators";
import { rateLimit, clientKeyFromParts } from "@/lib/rate-limit";
import { type ContactFormState } from "@/actions/types";

async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headerList.get("x-real-ip") ?? "unknown";
}

export async function submitLeadRequest(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const ip = await getClientIp();
  const limit = rateLimit(clientKeyFromParts(["contact", ip]), 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      status: "error",
      message: `Trop de demandes envoyées depuis votre connexion. Réessayez dans ${limit.retryAfterSeconds} secondes.`,
      errors: {},
    };
  }

  const raw: Record<string, string> = {};
  for (const field of ["fullName", "email", "company", "phone", "sector", "serviceType", "budgetRange", "message"]) {
    raw[field] = String(formData.get(field) ?? "").trim();
  }

  const parsed = leadRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Merci de corriger les champs signalés ci-dessous.",
      errors: flattenZodErrors(parsed.error),
    };
  }

  const data: LeadRequestInput = parsed.data;

  try {
    await prisma.leadRequest.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        company: data.company || null,
        phone: data.phone || null,
        sector: data.sector || null,
        serviceType: data.serviceType || null,
        budgetRange: data.budgetRange || null,
        message: data.message,
      },
    });
  } catch {
    return {
      status: "error",
      message: "Erreur serveur lors de l'enregistrement. Réessayez dans quelques instants ou écrivez-nous directement.",
      errors: {},
    };
  }

  return {
    status: "success",
    message:
      "Merci ! Votre demande a bien été enregistrée. Clément vous répond personnellement sous 24 heures ouvrées avec les prochaines étapes.",
    errors: {},
  };
}
