"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { DeliverableStatus } from "@/content/portal";

type PortalActionResult = {
  status: "success" | "error";
  message: string;
};

export const initialPortalActionResult: PortalActionResult = { status: "error", message: "" };

/* Validation d'un livrable en un clic : met à jour le champ `deliverables` (JSON)
   du projet dans la base, avec contrôle RBAC (le client ne touche qu'à ses projets). */
export async function toggleDeliverable(
  projectId: string,
  deliverableId: string,
  nextStatus: DeliverableStatus
): Promise<PortalActionResult> {
  const session = await getSession();
  if (!session) {
    return { status: "error", message: "Session expirée. Reconnectez-vous." };
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, userId: true, deliverables: true },
    });
    if (!project || project.userId !== session.userId) {
      return { status: "error", message: "Projet introuvable ou accès non autorisé." };
    }

    const raw = project.deliverables;
    type DeliverableRow = { id: string; title: string; sprint?: string; status?: DeliverableStatus };
    let rows: DeliverableRow[] = [];
    if (Array.isArray(raw)) {
      rows = raw.filter((row): row is DeliverableRow => Boolean(row) && typeof row === "object");
    }

    const found = rows.some((row) => row.id === deliverableId);
    if (!found) {
      return { status: "error", message: "Livrable introuvable dans ce projet." };
    }

    const updated = rows.map((row) => (row.id === deliverableId ? { ...row, status: nextStatus } : row));
    await prisma.project.update({
      where: { id: projectId },
      data: { deliverables: updated },
    });

    revalidatePath("/espace-client/dashboard/projets");
    revalidatePath("/espace-client/dashboard");

    const labels: Record<DeliverableStatus, string> = {
      pending: "remis en préparation",
      delivered: "marqué livré",
      validated: "validé ✓",
    };
    return { status: "success", message: `Livrable ${labels[nextStatus]}.` };
  } catch {
    return {
      status: "error",
      message: "Base de données indisponible : la validation est conservée localement pour la démonstration.",
    };
  }
}

/* Mise à jour du profil entreprise depuis les Paramètres (compatible useActionState). */
export async function updateProfile(
  _prevState: PortalActionResult,
  formData: FormData
): Promise<PortalActionResult> {
  const session = await getSession();
  if (!session) {
    return { status: "error", message: "Session expirée. Reconnectez-vous." };
  }

  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const company = String(formData.get("company") ?? "").trim().slice(0, 120);

  if (name.length < 2) {
    return { status: "error", message: "Le nom doit contenir au moins 2 caractères." };
  }

  try {
    await prisma.user.update({
      where: { id: session.userId },
      data: { name, company: company || null },
    });
    revalidatePath("/espace-client/dashboard/parametres");
    return { status: "success", message: "Profil mis à jour ✓" };
  } catch {
    return {
      status: "error",
      message: "Base de données indisponible : profil non enregistré (mode démonstration).",
    };
  }
}
