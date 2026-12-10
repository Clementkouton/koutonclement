import { z } from "zod";

export const leadRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Le nom complet doit contenir au moins 2 caractères.")
    .max(120, "Le nom complet ne peut pas dépasser 120 caractères."),
  email: z.string().trim().email("Adresse email invalide.").max(254, "Adresse email trop longue."),
  company: z.string().trim().max(120, "Le nom d'entreprise ne peut pas dépasser 120 caractères.").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(30, "Le numéro de téléphone ne peut pas dépasser 30 caractères.")
    .regex(/^[+\d\s().-]*$/, "Le numéro de téléphone contient des caractères invalides.")
    .optional()
    .or(z.literal("")),
  sector: z.string().trim().max(80).optional().or(z.literal("")),
  serviceType: z.string().trim().max(120).optional().or(z.literal("")),
  budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(20, "Décrivez votre besoin en au moins 20 caractères.")
    .max(2000, "Le message ne peut pas dépasser 2000 caractères."),
});

export type LeadRequestInput = z.infer<typeof leadRequestSchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(254, "Adresse email trop longue."),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(254, "Adresse email trop longue."),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères.").max(128, "Mot de passe trop long."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(120, "Le nom ne peut pas dépasser 120 caractères."),
  email: z.string().trim().email("Adresse email invalide.").max(254, "Adresse email trop longue."),
  company: z.string().trim().max(120, "Le nom d'entreprise ne peut pas dépasser 120 caractères.").optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
    .max(128, "Mot de passe trop long.")
    .regex(/[A-Za-z]/, "Le mot de passe doit contenir au moins une lettre.")
    .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const requestCodeSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(254, "Adresse email trop longue."),
});

export const verifyCodeSchema = z.object({
  email: z.string().trim().email("Adresse email invalide.").max(254, "Adresse email trop longue."),
  code: z.string().trim().regex(/^\d{6}$/, "Le code doit contenir exactement 6 chiffres."),
});

export function flattenZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
