import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function EspaceClientIndex() {
  const session = await getSession();
  redirect(session ? "/espace-client/dashboard" : "/espace-client/connexion");
}
