/* Données de démonstration du Portail Client — inspirées du template « Finexy finance dashboard »
   (sidebar, cartes de statistiques, graphiques SVG, tableaux). Toutes les données démo vivent ici
   pour brancher une API facilement. Utilisées en repli quand la base PostgreSQL est indisponible,
   et pour enrichir les écrans (factures, messages, exécutions agents). */

export type RunStatus = "success" | "warning" | "validation" | "running" | "failed";

export const portalDemo = {
  user: {
    name: "Awa Dossou",
    company: "StageTrack",
    initials: "AD",
    plan: "Produit dédié — Phase 2",
    accountManager: "KOUTON Clément",
  },
  statCards: [
    {
      label: "Budget projet engagé",
      value: "1 850 000",
      unit: "FCFA",
      delta: "sur 2 400 000 accordés",
      trend: "on-track" as const,
      spark: [0, 180, 420, 780, 1150, 1490, 1850],
    },
    {
      label: "Exécutions Agents IA ce mois",
      value: "1 284",
      unit: "runs",
      delta: "+18 % vs mois précédent",
      trend: "up" as const,
      spark: [820, 910, 980, 1060, 1140, 1210, 1284],
    },
    {
      label: "Heures économisées estimées",
      value: "37",
      unit: "h / mois",
      delta: "temps humain évité par vos automatisations",
      trend: "up" as const,
      spark: [6, 12, 18, 24, 28, 33, 37],
    },
    {
      label: "Livrables validés",
      value: "14",
      unit: "sur 18",
      delta: "4 en attente de votre validation",
      trend: "on-track" as const,
      spark: [2, 4, 6, 9, 11, 13, 14],
    },
  ],
  weeklyExecutions: {
    title: "Consommation API & Workflows n8n par semaine",
    unit: "milliers de requêtes",
    weeks: ["S44", "S45", "S46", "S47", "S48", "S49"],
    series: [
      { name: "API & LLM", color: "var(--electric)", values: [124, 138, 152, 161, 174, 182] },
      { name: "Workflows n8n", color: "var(--violet)", values: [42, 48, 55, 61, 66, 71] },
      { name: "Erreurs corrigées", color: "var(--warning)", values: [3, 2, 5, 3, 2, 1] },
    ],
  },
  statusDonut: [
    { label: "Réussies", value: 58, color: "var(--electric)" },
    { label: "En cours", value: 27, color: "var(--violet)" },
    { label: "Validation requise", value: 11, color: "var(--warning)" },
    { label: "Bloquées", value: 4, color: "var(--muted)" },
  ],
  polesDonut: [
    { label: "SaaS", value: 38, color: "var(--electric)" },
    { label: "Automatisation n8n", value: 29, color: "var(--violet)" },
    { label: "Agents RAG", value: 21, color: "var(--warning)" },
    { label: "Sécurité", value: 12, color: "var(--muted)" },
  ],
  milestones: [
    { week: "Semaine 49", title: "Module de validation des livrables", progress: 85, due: "Démo jeudi 10h" },
    { week: "Semaine 49", title: "Rapport PDF de suivi des stages", progress: 60, due: "Démo jeudi 10h" },
    { week: "Semaine 50", title: "Notifications email et WhatsApp", progress: 20, due: "Planifiée" },
    { week: "Semaine 51", title: "Migration pgvector et re-indexation", progress: 0, due: "À cadrer" },
  ],
  deliverables: [
    { id: "liv-01", sprint: "Sprint S49", title: "Maquettes du module de validation", status: "delivered" as const },
    { id: "liv-02", sprint: "Sprint S49", title: "API d'export Excel des suivis", status: "validated" as const },
    { id: "liv-03", sprint: "Sprint S49", title: "Rapport hebdomadaire S48 (PDF)", status: "validated" as const },
    { id: "liv-04", sprint: "Sprint S49", title: "Correctifs audit IDOR — lot 1", status: "delivered" as const },
    { id: "liv-05", sprint: "Sprint S48", title: "Intégration pgvector sur les documents", status: "pending" as const },
  ],
  monthEvents: [
    { date: "2026-12-11", title: "Démo hebdomadaire — 10h", tone: "info" as const },
    { date: "2026-12-16", title: "Restitution audit RAG — 14h", tone: "info" as const },
    { date: "2026-12-19", title: "Échéance facture FAC-2026-012", tone: "warning" as const },
    { date: "2026-12-24", title: "Revue mensuelle maintenance", tone: "info" as const },
    { date: "2026-12-31", title: "Livraison module validation (cible)", tone: "success" as const },
    { date: "2027-01-08", title: "Kick-off phase 3", tone: "info" as const },
    { date: "2027-01-15", title: "Démo phase 3 — itération 1", tone: "info" as const },
    { date: "2027-01-22", title: "Revue sécurité annuelle", tone: "warning" as const },
  ],
  thread: [
    { from: "team" as const, text: "Bonjour Awa ! Le module de validation est prêt pour la démo de jeudi.", at: "Hier, 15:12" },
    { from: "me" as const, text: "Parfait. Peut-on voir aussi le rapport PDF généré pendant la démo ?", at: "Hier, 16:40" },
    { from: "team" as const, text: "Bien sûr — au programme : revue du module, démo du rapport PDF, arbitrage des notifications email.", at: "Hier, 16:52" },
    { from: "me" as const, text: "Super, j'invite la directrice pédagogique. À jeudi !", at: "Hier, 17:05" },
  ],
  projects: [
    {
      title: "Portail de suivi des stages — v2",
      status: "IN_PROGRESS",
      progress: 72,
      budget: "2 400 000 FCFA",
      spent: "1 850 000 FCFA",
      nextMilestone: "Démo hebdomadaire — jeudi 10h",
      due: "31 janvier 2026",
    },
    {
      title: "Assistant RAG sur la documentation",
      status: "AUDIT",
      progress: 15,
      budget: "900 000 FCFA",
      spent: "135 000 FCFA",
      nextMilestone: "Restitution de l'audit — mardi 14h",
      due: "28 février 2026",
    },
    {
      title: "Maintenance & évolutions",
      status: "DEPLOYED",
      progress: 100,
      budget: "250 000 FCFA / mois",
      spent: "Forfait actif",
      nextMilestone: "Revue mensuelle — 5 du mois",
      due: "Continu",
    },
  ],
  agentRuns: [
    { id: "run-0842", agent: "Agent Support", task: "Réponse à un étudiant sur la date limite de dépôt", status: "success" as RunStatus, duration: "6 s", at: "Aujourd'hui, 09:12" },
    { id: "run-0841", agent: "Agent Documents", task: "Extraction des notes depuis 3 fichiers Excel", status: "success" as RunStatus, duration: "24 s", at: "Aujourd'hui, 08:47" },
    { id: "run-0840", agent: "Agent Reporting", task: "Rapport hebdomadaire — semaine 49", status: "validation" as RunStatus, duration: "1 min 12 s", at: "Aujourd'hui, 08:30" },
    { id: "run-0839", agent: "Agent Support", task: "Escalade : demande de prolongation hors règles", status: "warning" as RunStatus, duration: "9 s", at: "Hier, 17:55" },
    { id: "run-0838", agent: "Agent CRM", task: "Mise à jour de 42 fiches encadrants", status: "success" as RunStatus, duration: "38 s", at: "Hier, 16:20" },
    { id: "run-0837", agent: "Agent Documents", task: "Génération de 12 attestations PDF", status: "success" as RunStatus, duration: "52 s", at: "Hier, 14:03" },
    { id: "run-0836", agent: "Agent Reporting", task: "Rapprochement des validations en attente", status: "running" as RunStatus, duration: "en cours", at: "Hier, 11:31" },
    { id: "run-0835", agent: "Agent Support", task: "Réponses aux 7 demandes WhatsApp du matin", status: "success" as RunStatus, duration: "1 min 05 s", at: "Hier, 09:00" },
  ],
  invoices: [
    { id: "FAC-2026-012", label: "Phase 2 — itération 3", amount: "600 000 FCFA", status: "pending" as const, date: "09 décembre 2026", due: "À régler sous 15 jours" },
    { id: "FAC-2026-011", label: "Phase 2 — itération 2", amount: "600 000 FCFA", status: "paid" as const, date: "25 novembre 2026", due: "Payée le 02 décembre" },
    { id: "FAC-2026-010", label: "Phase 2 — itération 1", amount: "600 000 FCFA", status: "paid" as const, date: "11 novembre 2026", due: "Payée le 18 novembre" },
    { id: "FAC-2026-009", label: "Maintenance mensuelle — décembre", amount: "250 000 FCFA", status: "draft" as const, date: "01 décembre 2026", due: "Brouillon — envoi prévu le 15" },
  ],
  credits: {
    label: "Crédit d'accompagnement",
    value: "6 h 30",
    total: "10 h",
    detail: "Heures de support et de petites évolutions, utilisables jusqu'au 31 janvier 2026.",
  },
  messages: [
    { id: "msg-1", from: "KOUTON Clément", subject: "Démo de jeudi : ordre du jour", excerpt: "Au programme : revue du module de validation, démo du rapport PDF, arbitrage sur les notifications email…", at: "Il y a 2 h", unread: true },
    { id: "msg-2", from: "Agent Webgiverse", subject: "4 documents attendent votre validation", excerpt: "L'agent a préparé les attestations de la promotion 2026. Ouvrez l'écran Activité pour approuver ou corriger.", at: "Hier, 16:20", unread: true },
    { id: "msg-3", from: "KOUTON Clément", subject: "Proposition pour la phase 3", excerpt: "Conformément à la démo de la semaine 48, voici la proposition chiffrée pour l'ajout du module paiement…", at: "Lundi, 10:05", unread: false },
    { id: "msg-4", from: "Support Webgiverse", subject: "Maintenance planifiée dimanche 02h", excerpt: "Mise à jour de sécurité du portail, coupure prévue de 15 minutes entre 02h00 et 02h15 (GMT+1).", at: "Dimanche, 18:40", unread: false },
  ],
  notifications: [
    { id: "n1", title: "Validation requise", detail: "Rapport hebdomadaire S49 prêt à valider.", at: "Il y a 25 min", tone: "warning" as const },
    { id: "n2", title: "Livrable déposé", detail: "Maquettes du module de validation disponibles.", at: "Hier, 15:12", tone: "info" as const },
    { id: "n3", title: "Facture émise", detail: "FAC-2026-012 (600 000 FCFA) — échéance sous 15 jours.", at: "Hier, 09:00", tone: "info" as const },
    { id: "n4", title: "Objectif atteint", detail: "1 284 exécutions agents ce mois, +18 % vs novembre.", at: "30 novembre", tone: "success" as const },
  ],
  calendar: [
    { day: "Jeu 11", event: "Démo hebdomadaire — 10h00 (visio)" },
    { day: "Mar 16", event: "Restitution audit RAG — 14h00" },
    { day: "Ven 19", event: "Échéance facture FAC-2026-012" },
    { day: "Jeu 25", event: "Revue mensuelle maintenance — 10h00" },
  ],
};

export const runStatusMeta: Record<RunStatus, { label: string; className: string; dot: string }> = {
  success: { label: "Réussie", className: "bg-success-soft text-success", dot: "bg-success" },
  warning: { label: "Escalade", className: "bg-warning-soft text-warning", dot: "bg-warning" },
  validation: { label: "À valider", className: "bg-violet-soft text-violet", dot: "bg-violet" },
  running: { label: "En cours", className: "bg-electric-soft text-electric", dot: "bg-electric" },
  failed: { label: "Échec", className: "bg-warning-soft text-warning", dot: "bg-warning" },
};

export const invoiceStatusMeta: Record<"paid" | "pending" | "draft", { label: string; className: string }> = {
  paid: { label: "Payée", className: "bg-success-soft text-success" },
  pending: { label: "En attente", className: "bg-warning-soft text-warning" },
  draft: { label: "Brouillon", className: "bg-surface-alt text-muted" },
};

export const projectStatusMeta: Record<string, { label: string; className: string }> = {
  AUDIT: { label: "Audit en cours", className: "bg-warning-soft text-warning" },
  IN_PROGRESS: { label: "En développement", className: "bg-electric-soft text-electric" },
  DEPLOYED: { label: "En production", className: "bg-success-soft text-success" },
};

export type DeliverableStatus = "pending" | "delivered" | "validated";

export const deliverableStatusMeta: Record<DeliverableStatus, { label: string; className: string }> = {
  pending: { label: "En préparation", className: "bg-surface-alt text-muted" },
  delivered: { label: "Livré — à valider", className: "bg-warning-soft text-warning" },
  validated: { label: "Validé par vous", className: "bg-success-soft text-success" },
};
