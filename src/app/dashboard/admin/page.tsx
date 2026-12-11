import { redirect } from "next/navigation";

/**
 * Ancienne vue d'administration à onglets — remplacée par le Centre de
 * Commandement : /dashboard (vue d'ensemble) et les sections dédiées
 * /clients, /billing, /deliveries, /messages, /team, /system.
 */
export default function LegacyAdminPage() {
  redirect("/dashboard");
}
