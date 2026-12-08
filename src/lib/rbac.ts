// ============================================================
// WEBGIVEVERSE — Matrice RBAC (rôles & permissions)
// ------------------------------------------------------------
// Module PUR : aucun import serveur (ni Prisma, ni cookies) —
// importable par le middleware Edge, les pages et les composants.
// Les vérifications côté base de données vivent dans rbac-server.ts.
// ============================================================

export type Role = "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "SUPPORT" | "DEVELOPER" | "CLIENT";
export type AdminRole = Exclude<Role, "CLIENT">;

/** Rôles membres de l'équipe / administration. */
export const ADMIN_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT", "DEVELOPER"];

/** Hiérarchie décroissante (pour les badges et comparaisons). */
export const ROLE_RANK: Record<Role, number> = {
  SUPER_ADMIN: 5,
  ADMIN: 4,
  MANAGER: 3,
  DEVELOPER: 2,
  SUPPORT: 1,
  CLIENT: 0,
};

export function isAdminRole(role: string | null | undefined): role is AdminRole {
  return ADMIN_ROLES.includes(role as Role);
}

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Administrateur",
  MANAGER: "Manager",
  SUPPORT: "Support Client",
  DEVELOPER: "Développeur",
  CLIENT: "Client",
};

/** Descriptions strictes des droits — utilisées par la page Équipe. */
export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  SUPER_ADMIN:
    "Accès total sans restriction : finances SasPay, suppression de données, gestion des rôles, mode maintenance et configuration système.",
  ADMIN:
    "Administration complète de la plateforme : clients, devis, facturation SasPay, livraisons, messagerie et système. Hors gestion de l'équipe.",
  MANAGER:
    "Gestion des clients, devis, factures, livraisons et messagerie. Interdit : suppression de comptes, clés API système et rôles SUPER_ADMIN.",
  SUPPORT:
    "Chat client, demandes de contact et consultation des fiches clients uniquement. Interdit : finances, livraisons techniques, système et équipe.",
  DEVELOPER:
    "Projets, livraisons, logs techniques, statut des workflows et maintenance. Interdit : encaissements SasPay, facturation et gestion d'équipe.",
};

/** Classes du badge de rôle coloré (design system dashboard). */
export const ROLE_BADGE_CLASSES: Record<Role, string> = {
  SUPER_ADMIN: "bg-flame/15 text-flame",
  ADMIN: "bg-violet-500/15 text-violet-400",
  MANAGER: "bg-sky-500/15 text-sky-400",
  SUPPORT: "bg-teal-500/15 text-teal-400",
  DEVELOPER: "bg-amber-500/15 text-amber-400",
  CLIENT: "bg-[var(--db-surface-2)] text-[var(--db-muted)]",
};

// ---------- Capacités (permissions granulaires) ----------

export type Capability =
  | "overview" // page d'accueil équipe /dashboard (contenu filtré par finance)
  | "finance" // devis → factures, liens SasPay, transactions, relances
  | "clients" // consultation des fiches clients (SUPPORT inclus)
  | "clients_write" // ajustement crédits / données client
  | "deliveries" // pipeline Kanban, avancement projets, livrables
  | "messages" // contacts /contact + chat clients
  | "team" // gestion de l'équipe (rôles, suspension, révocation)
  | "system" // santé, logs, lecture de la configuration
  | "system_write"; // toggles maintenance / modules / configuration

const MATRIX: Record<Capability, Role[]> = {
  overview: ["SUPER_ADMIN", "ADMIN", "MANAGER", "DEVELOPER"],
  finance: ["SUPER_ADMIN", "ADMIN", "MANAGER"],
  clients: ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT"],
  clients_write: ["SUPER_ADMIN", "ADMIN", "MANAGER"],
  deliveries: ["SUPER_ADMIN", "ADMIN", "MANAGER", "DEVELOPER"],
  messages: ["SUPER_ADMIN", "ADMIN", "MANAGER", "SUPPORT"],
  team: ["SUPER_ADMIN"],
  system: ["SUPER_ADMIN", "ADMIN", "DEVELOPER"],
  system_write: ["SUPER_ADMIN", "ADMIN"],
};

/** Teste une capacité pour un rôle donné (utilisable en Edge/Client/Serveur). */
export function can(role: Role | null | undefined, capability: Capability): boolean {
  if (!role) return false;
  return MATRIX[capability].includes(role);
}

/** Page d'accueil d'un rôle entrant sur /dashboard. */
export function homeForRole(role: Role): string {
  if (role === "CLIENT") return "/dashboard";
  if (can(role, "overview")) return "/dashboard";
  // SUPPORT : directement sa messagerie.
  return "/dashboard/admin/messages";
}

/** Préfixes protégés du middleware : du plus spécifique au plus général. */
export const ADMIN_AREA_RULES: { prefix: string; capability: Capability }[] = [
  { prefix: "/dashboard/admin/team", capability: "team" },
  { prefix: "/dashboard/admin/system", capability: "system" },
  { prefix: "/dashboard/admin/clients", capability: "clients" },
  { prefix: "/dashboard/admin/billing", capability: "finance" },
  { prefix: "/dashboard/admin/deliveries", capability: "deliveries" },
  { prefix: "/dashboard/admin/messages", capability: "messages" },
  { prefix: "/dashboard/admin", capability: "overview" },
];
