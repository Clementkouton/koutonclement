/* Détails métier complémentaires : prérequis et format pédagogique des formations,
   cas d'usage sectoriels chiffrés, outils intégrés et garanties de conformité.
   Complète `formations` (site.ts) et `secteurs` (data.ts) — clé = slug. */

export type TrainingFormat = { mode: string; detail: string };

export type FormationDetail = {
  prerequis: string[];
  format: TrainingFormat[];
};

export const formationDetails: Record<string, FormationDetail> = {
  "formation-ia": {
    prerequis: [
      "Aucun prérequis technique — la formation est conçue pour les profils non techniques",
      "Un ordinateur avec un navigateur (les comptes gratuits ChatGPT ou Claude suffisent)",
      "Se munir de 2 ou 3 tâches réelles de son poste pour les ateliers pratiques",
    ],
    format: [
      { mode: "Workshop pratique (3 h à 1 journée)", detail: "70 % de pratique sur vos tâches réelles, 30 % de théorie utile. Chaque participant repart avec une tâche automatisée qu'il a réalisée lui-même." },
      { mode: "Office hours (1 h, à 15 jours)", detail: "Session de questions/réponses en visio pour débloquer les usages lancés pendant la formation." },
      { mode: "Hotline WhatsApp (30 jours)", detail: "Réponse aux questions de méthode sous 24 h ouvrées pendant le mois suivant la session." },
    ],
  },
  "formation-claude": {
    prerequis: [
      "Confortable avec les outils bureautiques et le web (aucun code requis)",
      "Un compte Claude gratuit ou Pro le jour de la formation",
      "Avoir des documents réels (rapports, contrats, notes de réunion) à travailler en atelier",
    ],
    format: [
      { mode: "Workshop pratique (3 h à 1 journée)", detail: "Projects, Artifacts, analyse de documents longs et prompts structurés, le tout sur vos fichiers réels." },
      { mode: "Office hours (1 h, à 15 jours)", detail: "Revue de vos Projects et de vos prompts avec correction personnalisée." },
      { mode: "Groupe d'entraide alumni", detail: "Accès au groupe WhatsApp des anciens participants pour partager usages et modèles." },
    ],
  },
  "formation-claude-code": {
    prerequis: [
      "Expérience du développement web ou logiciel (Git, terminal, tests)",
      "Un compte Claude payant avec accès à Claude Code",
      "Une base de code réelle (même petite) sur votre poste pour les refactoring guidés",
    ],
    format: [
      { mode: "Hackathon guidé (2 jours)", detail: "Jour 1 : fondations (CLAUDE.md, permissions, secrets). Jour 2 : refactoring et livraison d'une feature complète avec l'agent, sur votre vraie base de code." },
      { mode: "Office hours (2 × 1 h, sur 2 semaines)", detail: "Revue de vos CLAUDE.md et des workflows d'agent adoptés dans votre équipe." },
      { mode: "Checklist sécurité agent", detail: "Livraison d'une checklist de sécurité (permissions, secrets, CI) à appliquer dès le retour au poste." },
    ],
  },
  "formation-microsoft-copilot": {
    prerequis: [
      "Licence Microsoft 365 avec Copilot activée (ou version d'essai pour la session)",
      "Utilisation quotidienne de Word, Excel, Outlook ou Teams",
      "Aucun prérequis technique",
    ],
    format: [
      { mode: "Workshop par application (3 h à 1 journée)", detail: "Un bloc par application (Word, Excel, Outlook, Teams, PowerPoint) avec vos documents et emails réels." },
      { mode: "Office hours (1 h, à 15 jours)", detail: "Déblocage des cas d'usage lancés et ajustement des habitudes de travail." },
      { mode: "Plan d'adoption M365", detail: "Livraison d'un plan d'adoption prêt à déployer dans votre organisation, avec charte d'usage." },
    ],
  },
};

export type SecteurDetail = {
  useCases: { title: string; gain: string }[];
  tools: string[];
  compliance: string[];
};

/* Icônes Tabler par secteur (clés du map de src/components/icons.tsx). */
export const secteurIcons: Record<string, string> = {
  "private-equity": "briefcase",
  assurance: "shieldcheck",
  finance: "coin",
  btp: "construction",
  retail: "cart",
  sante: "stethoscope",
  energie: "bolt",
  "editeurs-logiciels": "code",
  "conseil-services": "users",
};

export const secteurDetails: Record<string, SecteurDetail> = {
  "private-equity": {
    useCases: [
      { title: "Synthèse de data rooms avant investissement", gain: "2× plus rapide — synthèses sourcées en heures au lieu de jours" },
      { title: "Reporting portfolio mensuel automatisé", gain: "3 jours/mois économisés par analyste" },
      { title: "Détection d'incohérences dans les business plans", gain: "100 % des documents relu par l'IA avant comité" },
      { title: "Base de connaissances des leçons apprises", gain: "-50 % de temps de recherche entre fonds" },
    ],
    tools: ["Claude (RAG longs documents)", "pgvector", "Notion / SharePoint", "Excel exports", "n8n"],
    compliance: [
      "Confidentialité maximale des API : vos documents ne servent jamais à entraîner des modèles",
      "Piste d'audit complète : chaque synthèse cite ses sources et son auteur (humain ou IA)",
      "Hébergement au choix, y compris dans l'Union européenne, avec clause de confidentialité",
    ],
  },
  assurance: {
    useCases: [
      { title: "Extraction automatique des données de sinistres", gain: "-40 % de temps de traitement par dossier" },
      { title: "Assistant client de premier niveau (WhatsApp, web)", gain: "60 % des demandes résolues sans agent humain" },
      { title: "RAG sur conditions générales et réglementation", gain: "Réponses réglementaires sourcées en secondes" },
      { title: "Pré-lecture des contrats et avenants", gain: "3× plus rapide sur les polices longues" },
    ],
    tools: ["OpenAI / Claude", "OCR documentaire", "WhatsApp Business API", "n8n", "PostgreSQL"],
    compliance: [
      "Journalisation complète des décisions assistées par IA (exigence de traçabilité)",
      "Escalade humaine obligatoire sur les décisions sensibles (refus, résiliation)",
      "RGPD : minimisation des données et droit à l'effacement appliqués aux index",
    ],
  },
  finance: {
    useCases: [
      { title: "Pr-analyse des dossiers de crédit avec scoring", gain: "-50 % de temps d'analyse par dossier" },
      { title: "Veille réglementaire quotidienne résumée", gain: "15 min/jour au lieu de 2 h de lecture" },
      { title: "Contrôles de conformité récurrents automatisés", gain: "300 contrôles/mois exécutés sans ressaisie" },
      { title: "Rapprochement des pièces comptables", gain: "-70 % d'écarts détectés tardivement" },
    ],
    tools: ["Claude (documents longs)", "n8n", "PostgreSQL + piste d'audit", "Excel / ERP webhooks", "OCR"],
    compliance: [
      "Piste d'audit exhaustive : chaque analyse IA est journalisée et reproductible",
      "Validation humaine requise pour toute décision client (accord, refus, limites)",
      "Ségrégation des données par institution, chiffrement au repos et en transit",
    ],
  },
  btp: {
    useCases: [
      { title: "Génération assistée des devis et rapports de chantier", gain: "Devis 3× plus vite, rapports prêts le jour même" },
      { title: "Portail chantier unique (photos, documents, validations)", gain: "Zéro classeur papier, zéro document perdu" },
      { title: "Comparaison automatique des devis fournisseurs", gain: "Écarts de prix détectés à +8 % en moyenne" },
      { title: "Suivi des avenants et de leurs impacts budget", gain: "Alertes systématiques avant dépassement" },
    ],
    tools: ["n8n", "WhatsApp (équipes terrain)", "OCR devis", "Next.js (portail)", "PostgreSQL"],
    compliance: [
      "Archivage probatoire des documents de chantier (durées légales paramétrables)",
      "Accès par rôles : conducteur de travaux, direction, sous-traitants ne voient que leur périmètre",
      "Sauvegardes quotidiennes et plan de reprise testé — le terrain ne s'arrête jamais",
    ],
  },
  retail: {
    useCases: [
      { title: "Assistant WhatsApp de support et de prise de commande", gain: "1 200 leads/mois qualifiés automatiquement, 24h/24" },
      { title: "Génération des fiches produits par lot", gain: "100 fiches/heure au lieu de 10 à la main" },
      { title: "Prévision de stock assistée par IA", gain: "-30 % de ruptures sur les références clés" },
      { title: "Réponses aux avis clients et synthèse hebdo", gain: "100 % des avis traités, synthèse prête le lundi" },
    ],
    tools: ["WhatsApp Business API", "OpenAI", "n8n", "Shopify / ERP webhooks", "PostgreSQL"],
    compliance: [
      "Consentement client tracé avant tout message automatisé (opt-in vérifiable)",
      "Aucune donnée de paiement ne transite par les modèles d'IA",
      "Historisation des conversations conforme aux exigences de preuve commerciale",
    ],
  },
  sante: {
    useCases: [
      { title: "Pré-remplissage des dossiers patients depuis les documents", gain: "-35 % de saisie administrative par consultation" },
      { title: "Assistant de prise de rendez-vous (WhatsApp, web)", gain: "60 % des rendez-vous posés sans appel" },
      { title: "RAG sur protocoles et recommandations internes", gain: "Réponses sourcées en secondes, hors diagnostic" },
      { title: "Suivi post-consultation automatisé", gain: "Rappels et questionnaires envoyés sans mobiliser le secrétariat" },
    ],
    tools: ["Claude (RAG protocoles)", "n8n", "WhatsApp Business API", "PostgreSQL chiffré", "Next.js"],
    compliance: [
      "Données de santé : hébergement dédié, chiffrement systématique, aucune exposition aux API publiques sans accord écrit",
      "L'IA n'émet jamais de diagnostic ni de prescription — assistance administrative et documentaire uniquement",
      "RGPD + exigences locales de confidentialité médicale : minimisation, journalisation, effacement",
    ],
  },
  energie: {
    useCases: [
      { title: "Veille réglementaire et tarifaire quotidienne", gain: "Synthèse du jour prête à 8h, sources citées" },
      { title: "Suivi automatisé des compteurs et anomalies", gain: "Anomalies détectées en heures au lieu de semaines" },
      { title: "Rédaction assistée des rapports HSE", gain: "Rapports mensuels prêts en 1 h au lieu d'une journée" },
      { title: "Réponses clients automatisées (facturation, coupures)", gain: "70 % des demandes résolues au premier contact" },
    ],
    tools: ["n8n", "OpenAI / Claude", "OCR factures", "PostgreSQL + séries temporelles", "Slack / Teams"],
    compliance: [
      "Traçabilité des alertes techniques : chaque anomalie est journalisée avec sa source",
      "Séparation stricte des données d'exploitation et des assistants IA",
      "Sauvegardes et supervision conformes aux exigences de continuité de service",
    ],
  },
  "editeurs-logiciels": {
    useCases: [
      { title: "Renfort d'ingénierie IA à la demande", gain: "Une feature IA livrée en 2-4 semaines, sans recruter" },
      { title: "Support client de second niveau assisté", gain: "-50 % de tickets escaladés à vos développeurs" },
      { title: "Migration et modernisation de modules legacy", gain: "Refactoring guidé par agent, tests à l'appui" },
      { title: "Documentation produit générée depuis le code", gain: "Docs toujours à jour, générées à chaque release" },
    ],
    tools: ["Claude Code", "MCP", "GitHub CI", "OpenAI", "PostgreSQL + pgvector"],
    compliance: [
      "Code et propriété intellectuelle 100 % client — aucun verrouillage sur nos briques",
      "Secrets et identifiants gérés dans votre coffre, jamais dans nos environnements",
      "Revue humaine systématique de tout code généré par agent avant fusion",
    ],
  },
  "conseil-services": {
    useCases: [
      { title: "Assistant RAG sur votre base documentaire", gain: "87 % des questions résolues sans consultant, -12 h/semaine" },
      { title: "Production accélérée des livrables de mission", gain: "Premiers brouillons en minutes, sous votre charte" },
      { title: "Veille sectorielle quotidienne par client", gain: "Briefing personnalisé par compte, chaque matin" },
      { title: "Automatisation des propositions commerciales", gain: "Propositions chiffrées prêtes en 30 minutes" },
    ],
    tools: ["Claude (RAG)", "pgvector", "Notion / Drive", "n8n", "Next.js"],
    compliance: [
      "Confidentialité client par cloisonnement des index (un espace par mission)",
      "Aucune donnée client utilisée pour entraîner un modèle, contractuellement",
      "Livraison du code et de l'index : vous pouvez continuer sans nous, à tout moment",
    ],
  },
};
