/** Concatène des classes conditionnelles (mini-cn). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Formate un montant selon la devise sélectionnée. */
export function formatMoney(amount: number, currency: "FCFA" | "USD" | "EUR"): string {
  if (currency === "FCFA") {
    return `${amount.toLocaleString("fr-FR").replace(/,/g, " ")} FCFA`;
  }
  if (currency === "USD") return `$${amount.toLocaleString("en-US")}`;
  return `${amount.toLocaleString("fr-FR").replace(/,/g, " ")} €`;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
}

export function formatShortDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export const PLAN_LABELS: Record<string, string> = {
  STARTER: "Pack Assistant IA Starter",
  AUTOMATION: "Pack Automatisation & Croissance",
  SAAS_ON_DEMAND: "Architecture SaaS & IA sur mesure",
};
