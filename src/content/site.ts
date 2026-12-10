export * from "./data";
export * from "./offers";
export * from "./portal";
export * from "./serviceDetails";
export * from "./details";
export * from "./playbooks";

export const siteConfig = {
  name: "Webgiverse",
  legalName: "Webgiverse SARL",
  url: "https://webgiverse.com",
  tagline: "Agence IA & Software",
  description:
    "Webgiverse conçoit les assistants IA, les automatisations et les plateformes web qui travaillent pour votre entreprise 24h/24. Audit, développement, déploiement et portail client dédié.",
  email: "contact@webgiverse.com",
  phone: "+229 01 00 00 00 00",
  cities: ["Cotonou", "Abomey-Calavi", "Lokossa"],
  coverage: "Bénin — Remote international & local",
  founder: {
    name: "KOUTON Clément",
    role: "Fondateur & Ingénieur en Génie Logiciel",
    degree: "Master 2 en Génie Logiciel — IFRI (Institut de Formation et de Recherche Informatique), Bénin",
    portfolio: "https://clementlabs.vercel.app",
    bio: "Ingénieur en Génie Logiciel formé à l'IFRI (Bénin), Clément conçoit des plateformes web et des systèmes d'IA depuis plusieurs années : SaaS métiers, assistants conversationnels, automatisations n8n et audits de sécurité. Il a fondé Webgiverse pour rendre ces technologies accessibles aux PME et institutions, avec un exigence simple : du concret, livré, documenté et mesurable.",
  },
  cta: {
    primary: "Demander un audit gratuit",
    secondary: "Voir nos réalisations",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
  description?: string;
};

export const navGroups: {
  label: string;
  href?: string;
  columns?: { title: string; items: NavItem[] }[];
  items?: NavItem[];
}[] = [
  {
    label: "Services",
    columns: [
      {
        title: "Développement & sécurité",
        items: [
          { label: "Développement Web & SaaS", href: "/services/developpement-web-saas", description: "Plateformes et applications métiers sur mesure" },
          { label: "Assistants Virtuels & RAG", href: "/services/assistants-virtuels-rag", description: "Agents connectés à vos données, réponses sourcées" },
          { label: "Audit & Sécurité Web", href: "/services/audit-securite-web", description: "OWASP, tests d'intrusion, correctifs" },
        ],
      },
      {
        title: "IA & automatisation",
        items: [
          { label: "Acculturation IA", href: "/services/acculturation-ia", description: "Faire monter vos équipes en compétence" },
          { label: "Audit IA", href: "/services/audit-ia", description: "Identifier les cas d'usage rentables" },
          { label: "Automatisation IA", href: "/services/automatisation-ia", description: "Workflows qui travaillent 24h/24" },
          { label: "Produit IA & Ops", href: "/services/produit-ia-ops", description: "De l'idée au produit en production" },
        ],
      },
      {
        title: "Agences spécialisées & coaching",
        items: [
          { label: "Agence n8n", href: "/services/agence-n8n", description: "Workflows n8n conçus et maintenus par des experts" },
          { label: "Agence Agent IA", href: "/services/agence-agent-ia", description: "Agents autonomes fiables et supervisés" },
          { label: "Agence Claude", href: "/services/agence-claude", description: "Claude, MCP et Claude Code en entreprise" },
          { label: "Agence OpenAI", href: "/services/agence-openai", description: "GPT, Assistants API et RAG OpenAI" },
          { label: "Coaching Dirigeant IA", href: "/services/coaching-dirigeant-ia", description: "Piloter la transition IA de votre entreprise" },
        ],
      },
    ],
  },
  {
    label: "Formations",
    items: [
      { label: "Formation IA pour équipes", href: "/formations/formation-ia", description: "Acculturation complète, 1 journée" },
      { label: "Formation Claude", href: "/formations/formation-claude", description: "Maîtriser Claude au quotidien, 1 journée" },
      { label: "Formation Claude Code", href: "/formations/formation-claude-code", description: "Coder avec un agent IA, 2 jours" },
      { label: "Formation Microsoft Copilot", href: "/formations/formation-microsoft-copilot", description: "M365 augmenté par l'IA, 1 journée" },
    ],
  },
  {
    label: "Secteurs",
    items: [
      { label: "Private Equity", href: "/secteurs/private-equity" },
      { label: "Assurance", href: "/secteurs/assurance" },
      { label: "Finance", href: "/secteurs/finance" },
      { label: "BTP", href: "/secteurs/btp" },
      { label: "Retail", href: "/secteurs/retail" },
      { label: "Santé", href: "/secteurs/sante" },
      { label: "Énergie", href: "/secteurs/energie" },
      { label: "Éditeurs logiciels", href: "/secteurs/editeurs-logiciels" },
      { label: "Conseil & services", href: "/secteurs/conseil-services" },
    ],
  },
  { label: "Projets", href: "/projets" },
  { label: "Ressources", href: "/ressources" },
  { label: "À propos", href: "/a-propos" },
];

export type Service = {
  slug: string;
  name: string;
  shortName: string;
  icon: string;
  accent: "electric" | "violet";
  tagline: string;
  description: string;
  features: string[];
  useCases: string[];
  deliverables: string[];
  process: { step: string; detail: string }[];
};

export const services: Service[] = [
  {
    slug: "developpement-web-saas",
    name: "Développement Web & SaaS",
    shortName: "Web & SaaS",
    icon: "code",
    accent: "electric",
    tagline: "Des plateformes web et SaaS robustes, de l'idée au déploiement.",
    description:
      "Nous concevons et développons des applications web et des SaaS métiers avec Next.js, TypeScript et PostgreSQL : tableaux de bord, portails clients, plateformes de gestion, outils internes. Chaque projet est livré avec un code propre, documenté, testé et 100 % propriété du client.",
    features: [
      "Architecture Next.js 15 (App Router) et React 19",
      "Base de données PostgreSQL modélisée avec Prisma",
      "Authentification sécurisée et contrôle d'accès par rôles (RBAC)",
      "Interfaces responsive en Tailwind CSS, thème clair et sombre",
      "Tests, documentation technique et transfert de compétences",
      "Hébergement, CI/CD et supervision en option",
    ],
    useCases: [
      "Lancer un SaaS from scratch avec abonnements Stripe",
      "Digitaliser un processus interne (suivi, reporting, validation)",
      "Moderniser un outil vieillissant sans interrompre l'activité",
      "Créer un portail client avec espaces et permissions",
    ],
    deliverables: [
      "Application déployée et nom de domaine configuré",
      "Code source complet dans un dépôt Git à votre nom",
      "Documentation technique et guide d'administration",
      "Formation de vos équipes à la prise en main",
      "Contrat de maintenance et d'évolution en option",
    ],
    process: [
      { step: "Audit & cadrage", detail: "Atelier de cadrage gratuit : objectifs, utilisateurs, périmètre et budget. Vous repartez avec une spécification claire." },
      { step: "Conception", detail: "Maquettes des écrans clés, modèle de données et choix techniques validés avec vous avant la première ligne de code." },
      { step: "Développement itératif", detail: "Livraisons hebdomadaires via le Portail Client Webgiverse : vous voyez l'avancement et testez chaque démo." },
      { step: "Déploiement & transfert", detail: "Mise en production sécurisée, formation, documentation et accompagnement post-lancement." },
    ],
  },
  {
    slug: "assistants-virtuels-rag",
    name: "Assistants Virtuels & RAG",
    shortName: "Assistants & RAG",
    icon: "chat",
    accent: "violet",
    tagline: "Des agents qui répondent avec vos données, sources à l'appui.",
    description:
      "Nous construisons des assistants conversationnels connectés à votre base documentaire (RAG) : réponses exactes, citées et vérifiables. Support client, onboarding interne, veille réglementaire ou documentation produit : vos équipes et vos clients obtiennent la bonne réponse en quelques secondes.",
    features: [
      "Recherche sémantique sur vos documents (PDF, Notion, bases internes)",
      "Réponses sourcées avec citations vérifiables",
      "Déploiement sur vos canaux : site web, WhatsApp, Slack, Teams",
      "Garde-fous : l'assistant répond uniquement à partir de vos sources",
      "Mesure de la qualité : taux de réponse autonome, escalade humaine",
      "Mise à jour continue de la base de connaissances",
    ],
    useCases: [
      "Support client 24h/24 sur votre site et WhatsApp",
      "Assistant interne pour la documentation RH ou technique",
      "Veille réglementaire et synthèse de documents longs",
      "Onboarding des nouveaux collaborateurs",
    ],
    deliverables: [
      "Assistant déployé sur vos canaux",
      "Pipeline d'ingestion et d'indexation de vos documents",
      "Tableau de bord de qualité et d'usage",
      "Guide d'administration de la base de connaissances",
      "Rapport de performance initial (taux de réponse autonome)",
    ],
    process: [
      { step: "Audit & cadrage", detail: "Analyse de vos sources documentaires et de vos cas d'usage prioritaires. Définition des garde-fous." },
      { step: "Prototype", detail: "Premier assistant connecté à un échantillon de vos documents, testé avec vos équipes sous 2 semaines." },
      { step: "Industrialisation", detail: "Ingestion complète, évaluation qualité, intégration aux canaux de votre choix." },
      { step: "Suivi & amélioration", detail: "Mesure continue du taux de réponse autonome et enrichissement de la base." },
    ],
  },
  {
    slug: "audit-securite-web",
    name: "Audit & Sécurité Web",
    shortName: "Audit & Sécurité",
    icon: "shield",
    accent: "electric",
    tagline: "Identifiez les failles avant que quelqu'un d'autre ne le fasse.",
    description:
      "Nous auditons vos applications web et API selon l'OWASP Top 10 : contrôle d'accès (IDOR), injections, configuration, dépendances. Vous recevez un rapport priorisé, les correctifs appliqués et des recommandations de durcissement. Idéal avant un lancement ou une certification.",
    features: [
      "Tests d'autorisation systématiques (IDOR, élévation de privilèges)",
      "Revue de configuration : en-têtes de sécurité, CSP, cookies",
      "Analyse des dépendances et des vulnérabilités connues",
      "Tests d'injection et validation des entrées",
      "Rapport priorisé avec criticité, preuve et correctif",
      "Atelier de restitution pour vos développeurs",
    ],
    useCases: [
      "Sécuriser une application avant son lancement public",
      "Répondre à une exigence client ou réglementaire",
      "Auditer une API exposée à des partenaires",
      "Reprendre un code existant sans documentation",
    ],
    deliverables: [
      "Rapport d'audit complet et priorisé",
      "Correctifs de sécurité appliqués (option)",
      "En-têtes de sécurité et durcissement configurés",
      "Checklist de sécurité réutilisable pour vos équipes",
      "Session de restitution et de questions/réponses",
    ],
    process: [
      { step: "Périmètre", detail: "Cartographie des cibles : application, API, rôles, données sensibles. Signature d'un NDA si nécessaire." },
      { step: "Tests", detail: "Campagne de tests OWASP : autorisation, authentification, injection, configuration." },
      { step: "Rapport", detail: "Vulnérabilités classées par criticité, avec preuve, impact et correctif recommandé." },
      { step: "Correction & suivi", detail: "Application des correctifs et re-test pour valider la fermeture des failles." },
    ],
  },
  {
    slug: "acculturation-ia",
    name: "Acculturation IA",
    shortName: "Acculturation IA",
    icon: "school",
    accent: "violet",
    tagline: "Faites monter vos équipes en compétence sur l'IA, vraiment.",
    description:
      "Programme d'acculturation conçu pour les équipes non techniques : comprendre l'IA générative, identifier les cas d'usage concrets de votre métier, pratiquer sur vos propres tâches et adopter les bons réflexes de sécurité. 70 % de pratique, 30 % de théorie, exemples tirés de votre quotidien.",
    features: [
      "Panorama clair de l'IA générative, sans jargon",
      "Ateliers pratiques sur vos documents et vos tâches réelles",
      "Prompt engineering accessible aux non-techniciens",
      "Cadre d'usage : confidentialité, vérification, limites",
      "Bibliothèque de prompts réutilisables par métier",
      "Mesure de l'adoption et plan de suite",
    ],
    useCases: [
      "Faire adopter l'IA par une équipe marketing ou RH",
      "Lever les réticences par la pratique encadrée",
      "Harmoniser les usages et sécuriser les pratiques",
      "Préparer une organisation à un projet IA plus large",
    ],
    deliverables: [
      "Sessions de formation (présentiel Bénin ou remote)",
      "Bibliothèque de prompts métiers prête à l'emploi",
      "Charte d'usage de l'IA personnalisée",
      "Support de cours complet remis aux participants",
      "Rapport d'adoption et recommandations",
    ],
    process: [
      { step: "Diagnostic", detail: "Enquête rapide sur les usages actuels, les outils disponibles et les besoins par équipe." },
      { step: "Programme sur mesure", detail: "Construction des ateliers à partir de vos cas d'usage réels et de vos outils." },
      { step: "Animation", detail: "Sessions pratiques : chaque participant repart ayant réalisé une tâche réelle avec l'IA." },
      { step: "Ancrage", detail: "Charte d'usage, bibliothèque de prompts et point de suivi à 30 jours." },
    ],
  },
  {
    slug: "audit-ia",
    name: "Audit IA",
    shortName: "Audit IA",
    icon: "search",
    accent: "electric",
    tagline: "Identifiez les cas d'usage IA rentables de votre entreprise.",
    description:
      "En 2 à 3 semaines, nous cartographions vos processus, quantifions le temps passé sur les tâches automatisables et identifions les cas d'usage IA à meilleur retour sur investissement. Vous recevez une feuille de route priorisée : quoi automatiser, avec quoi, en combien de temps, pour quel gain.",
    features: [
      "Cartographie des processus et des points de friction",
      "Quantification du temps et des coûts automatisables",
      "Évaluation des outils du marché (LLM, agents, plateformes)",
      "Analyse des risques : données, confidentialité, conformité",
      "Feuille de route priorisée par retour sur investissement",
      "Présentation aux décideurs incluse",
    ],
    useCases: [
      "Décider où investir en premier avant d'acheter des outils",
      "Chiffrer le potentiel d'un projet d'automatisation",
      "Convaincre un comité de direction avec des chiffres",
      "Éviter les achats d'outils inadaptés",
    ],
    deliverables: [
      "Rapport d'audit IA (processus, gisements, risques)",
      "Feuille de route priorisée à 6 mois",
      "Estimation des gains par cas d'usage",
      "Recommandation d'outils argumentée",
      "Présentation de synthèse pour la direction",
    ],
    process: [
      { step: "Immersion", detail: "Entretiens avec les équipes et analyse de vos outils et données (dans le respect de la confidentialité)." },
      { step: "Analyse", detail: "Quantification des tâches automatisables et sélection des cas d'usage à fort retour." },
      { step: "Feuille de route", detail: "Priorisation, chiffrage des gains et estimation des délais et budgets." },
      { step: "Restitution", detail: "Présentation aux décideurs et plan d'action immédiat." },
    ],
  },
  {
    slug: "automatisation-ia",
    name: "Automatisation IA",
    shortName: "Automatisation IA",
    icon: "bolt",
    accent: "violet",
    tagline: "Des workflows qui travaillent 24h/24 pendant que vous avancez.",
    description:
      "Nous automatisons vos tâches répétitives avec l'IA : qualification de leads, traitement de documents, reporting, relances, synchronisation d'outils. Chaque workflow est supervisé, journalisé et mesure son propre impact : temps gagné, volume traité, taux d'erreur.",
    features: [
      "Analyse des tâches répétitives et priorisation",
      "Workflows n8n, Make ou sur mesure avec étapes IA",
      "Intégration WhatsApp, email, CRM, ERP, Google Workspace",
      "Supervision humaine aux points de décision",
      "Journalisation complète et alertes en cas d'échec",
      "Mesure d'impact : temps gagné, volumes, taux de réussite",
    ],
    useCases: [
      "Qualifier et router automatiquement les leads entrants",
      "Extraire et classer des documents (factures, devis, CV)",
      "Générer un reporting hebdomadaire automatique",
      "Synchroniser deux outils qui ne se parlent pas",
    ],
    deliverables: [
      "Workflows déployés et documentés",
      "Supervision et alertes configurées",
      "Tableau de mesure d'impact",
      "Formation de l'équipe à la supervision",
      "Maintenance corrective et évolutive en option",
    ],
    process: [
      { step: "Cadrage", detail: "Sélection d'un premier workflow à fort gain, définition des règles et des points de contrôle humain." },
      { step: "Prototype", detail: "Workflow fonctionnel sur un volume réel restreint, mesures initiales." },
      { step: "Mise en production", detail: "Généralisation, alertes, supervision et documentation." },
      { step: "Extension", detail: "Réplication de la démarche sur les autres processus prioritaires." },
    ],
  },
  {
    slug: "produit-ia-ops",
    name: "Produit IA & Ops",
    shortName: "Produit IA & Ops",
    icon: "rocket",
    accent: "electric",
    tagline: "De l'idée au produit IA en production, avec les opérations qui suivent.",
    description:
      "Pour les entreprises qui veulent aller plus loin qu'un prototype : nous concevons, construisons et opérons des produits intégrant l'IA — fonctionnalité IA dans un SaaS existant, agent en production, pipeline de traitement documentaire. Évaluation qualité, coûts d'inférence, monitoring et mise à l'échelle inclus.",
    features: [
      "Spécification produit et choix du modèle adapté",
      "Développement de la fonctionnalité IA complète",
      "Évaluation systématique : jeux de tests, mesure de qualité",
      "Monitoring des coûts d'inférence et de la latence",
      "Stratégie de montée en charge et de repli",
      "Opérations : supervision, alertes, amélioration continue",
    ],
    useCases: [
      "Ajouter un copilote IA à votre SaaS existant",
      "Mettre un agent en production avec garanties de qualité",
      "Industrialiser un traitement documentaire à grande échelle",
      "Réduire les coûts d'inférence d'un produit existant",
    ],
    deliverables: [
      "Fonctionnalité IA en production",
      "Jeu d'évaluation qualité automatisé",
      "Dashboard de monitoring (qualité, coûts, latence)",
      "Documentation d'exploitation (runbook)",
      "Plan d'évolution trimestriel",
    ],
    process: [
      { step: "Spécification", detail: "Cadrage produit, choix du modèle, définition des critères de qualité mesurables." },
      { step: "Construction", detail: "Développement itératif avec évaluations régulières sur vos cas réels." },
      { step: "Mise en production", detail: "Déploiement progressif, monitoring, procédures de repli." },
      { step: "Opérations", detail: "Supervision continue, optimisation des coûts et amélioration de la qualité." },
    ],
  },
  {
    slug: "agence-n8n",
    name: "Agence n8n",
    shortName: "Agence n8n",
    icon: "branch",
    accent: "violet",
    tagline: "Vos workflows n8n conçus, sécurisés et maintenus par des experts.",
    description:
      "Nous concevons des workflows n8n fiables pour votre entreprise : intégrations d'outils, étapes IA, gestion d'erreurs, environnement de test et de production séparés. Nous reprenons aussi les workflows existants fragiles et les rendons maintenables.",
    features: [
      "Conception de workflows avec gestion d'erreurs native",
      "Environnements dev / prod séparés et versionnés",
      "Connexion de n8n à vos LLM et agents IA",
      "Sécurisation : credentials, rôles, webhooks signés",
      "Reprise et refonte de workflows existants",
      "Documentation visuelle de chaque workflow",
    ],
    useCases: [
      "Connecter votre CRM, votre ERP et vos canaux de vente",
      "Automatiser un processus de bout en bout avec IA au milieu",
      "Sauver un workflow existant qui casse toutes les semaines",
      "Auto-héberger n8n proprement avec supervision",
    ],
    deliverables: [
      "Workflows déployés en production",
      "Documentation visuelle par workflow",
      "Procédures de reprise en cas d'incident",
      "Formation de votre équipe interne",
      "Contrat de maintenance optionnel",
    ],
    process: [
      { step: "Cartographie", detail: "Recensement des outils connectés et des flux de données existants." },
      { step: "Conception", detail: "Schéma des workflows, gestion des erreurs et des cas limites validée avec vous." },
      { step: "Déploiement", detail: "Mise en place dev puis prod, tests sur volumes réels." },
      { step: "Transfert", detail: "Documentation, formation et maintenance optionnelle." },
    ],
  },
  {
    slug: "agence-agent-ia",
    name: "Agence Agent IA",
    shortName: "Agence Agent IA",
    icon: "robot",
    accent: "electric",
    tagline: "Des agents autonomes fiables, supervisés et réellement utiles.",
    description:
      "Nous construisons des agents IA qui exécutent de vraies missions : rechercher, rédiger, extraire, mettre à jour vos systèmes. Chaque agent a un périmètre défini, des outils autorisés, des points de validation humaine et des mesures de qualité. Pas de démonstration : des agents en production.",
    features: [
      "Définition du périmètre et des outils autorisés",
      "Boucles d'exécution avec validation humaine aux étapes critiques",
      "Mémoire et accès à vos données (RAG, bases, API)",
      "Journalisation complète des actions de l'agent",
      "Mesure de qualité et taux d'achèvement des missions",
      "Escalade automatique vers un humain en cas de doute",
    ],
    useCases: [
      "Agent de veille qui résume votre marché chaque matin",
      "Agent de saisie qui met à jour vos systèmes depuis vos emails",
      "Agent de support qui traite les demandes de premier niveau",
      "Agent de recherche documentaire pour vos analystes",
    ],
    deliverables: [
      "Agent déployé avec périmètre documenté",
      "Journal d'actions et tableau de supervision",
      "Seuils d'escalade humaine configurés",
      "Rapport de qualité mensuel",
      "Évolutions selon vos retours terrain",
    ],
    process: [
      { step: "Définition de mission", detail: "Une mission claire, un périmètre fermé, des outils autorisés explicites." },
      { step: "Prototype supervisé", detail: "L'agent travaille sous supervision humaine totale, chaque action est revue." },
      { step: "Autonomie progressive", detail: "Élargissement progressif du périmètre à mesure que la qualité est prouvée." },
      { step: "Production", detail: "Supervision par exceptions : vous n'intervenez que sur les cas signalés." },
    ],
  },
  {
    slug: "agence-claude",
    name: "Agence Claude",
    shortName: "Agence Claude",
    icon: "sparkles",
    accent: "violet",
    tagline: "Claude, MCP et Claude Code intégrés à vos opérations.",
    description:
      "Expertise Anthropic pour votre entreprise : intégration de l'API Claude dans vos produits, serveurs MCP pour connecter Claude à vos systèmes, déploiement de Claude Code dans vos équipes de développement. Choix des modèles, maîtrise des coûts et garde-fous inclus.",
    features: [
      "Intégration de l'API Claude (Messages, tools, batch)",
      "Serveurs MCP pour connecter Claude à vos outils internes",
      "Claude Code : setup, règles de projet et bonnes pratiques d'équipe",
      "Prompt engineering avancé et évaluation de qualité",
      "Choix du bon modèle par usage et optimisation des coûts",
      "Garde-fous : données, confidentialité, filtrage",
    ],
    useCases: [
      "Brancher Claude sur votre base documentaire interne",
      "Équiper vos développeurs de Claude Code efficacement",
      "Construire un assistant produit propulsé par Claude",
      "Automatiser l'analyse de documents longs et complexes",
    ],
    deliverables: [
      "Intégration Claude en production",
      "Serveurs MCP documentés et sécurisés",
      "Configuration Claude Code pour vos équipes",
      "Jeu d'évaluation qualité de vos prompts",
      "Estimation et suivi des coûts par usage",
    ],
    process: [
      { step: "Cadrage", detail: "Sélection des usages où Claude apporte le plus, analyse des données à connecter." },
      { step: "Intégration", detail: "Développement des intégrations API et MCP, tests sur vos cas réels." },
      { step: "Évaluation", detail: "Mesure de qualité systématique et ajustement des prompts et modèles." },
      { step: "Adoption", detail: "Formation des équipes et suivi des coûts et de la qualité." },
    ],
  },
  {
    slug: "agence-openai",
    name: "Agence OpenAI",
    shortName: "Agence OpenAI",
    icon: "brain",
    accent: "electric",
    tagline: "GPT, Assistants API et RAG OpenAI intégrés à vos produits.",
    description:
      "Nous intégrons les technologies OpenAI dans vos applications : GPT pour la génération et l'analyse, Assistants API pour les agents, embeddings pour la recherche sémantique. Architecture de coûts maîtrisée, évaluation qualité et conformité des données.",
    features: [
      "Intégration GPT (génération, analyse, extraction structurée)",
      "Assistants API et function calling pour vos agents",
      "Recherche sémantique avec embeddings OpenAI",
      "Batch API pour les traitements à fort volume à moindre coût",
      "Évaluation qualité et jeux de tests automatisés",
      "Gestion des coûts : caching, choix des modèles, quotas",
    ],
    useCases: [
      "Ajouter une génération de contenu à votre plateforme",
      "Classifier et extraire des données de documents en masse",
      "Construire une recherche sémantique interne",
      "Automatiser la rédaction de rapports récurrents",
    ],
    deliverables: [
      "Intégration OpenAI en production",
      "Jeu d'évaluation qualité automatisé",
      "Estimation des coûts par volume traité",
      "Documentation technique et d'exploitation",
      "Recommandations de conformité des données",
    ],
    process: [
      { step: "Cadrage", detail: "Choix des modèles et de l'architecture selon vos cas d'usage et votre budget." },
      { step: "Intégration", detail: "Développement, tests et évaluation qualité sur vos données réelles." },
      { step: "Production", detail: "Déploiement avec quotas, monitoring et gestion des coûts." },
      { step: "Optimisation", detail: "Réduction des coûts et amélioration continue de la qualité." },
    ],
  },
  {
    slug: "coaching-dirigeant-ia",
    name: "Coaching Dirigeant IA",
    shortName: "Coaching Dirigeant",
    icon: "compass",
    accent: "violet",
    tagline: "Pilotez la transition IA de votre entreprise avec un sparring partner technique.",
    description:
      "Un accompagnement mensuel dédié aux dirigeants et comités de direction : décryptage des annonces IA, arbitrage des investissements, pilotage des projets, gestion du changement. Vous disposez d'un expert technique à vos côtés, sans recruter un poste de CTO IA.",
    features: [
      "Séances mensuelles individuelles ou avec le comité de direction",
      "Décryptage des annonces et des outils du marché",
      "Arbitrage des investissements et des fournisseurs",
      "Suivi des projets IA et de leurs indicateurs",
      "Préparation des décisions structurantes (données, recrutement)",
      "Ligne directe pour les questions urgentes",
    ],
    useCases: [
      "Structurer une feuille de route IA crédible à 12 mois",
      "Évaluer une proposition de fournisseur ou de projet interne",
      "Mesurer le retour réel des outils IA déployés",
      "Préparer une transformation d'équipe autour de l'IA",
    ],
    deliverables: [
      "Compte rendu et décisions après chaque séance",
      "Feuille de route IA vivante, mise à jour chaque mois",
      "Grille d'évaluation des projets et fournisseurs",
      "Indicateurs de suivi de la transformation",
      "Accès direct par email entre les séances",
    ],
    process: [
      { step: "État des lieux", detail: "Première séance : maturité IA, projets en cours, objectifs business." },
      { step: "Rythme mensuel", detail: "Séance de pilotage : décisions, arbitrages, prochaines étapes." },
      { step: "Suivi", detail: "Indicateurs partagés et ajustements continus de la feuille de route." },
      { step: "Bilan trimestriel", detail: "Mesure des résultats et recalibrage des priorités." },
    ],
  },
];

export type Formation = {
  slug: string;
  title: string;
  duration: string;
  format: string;
  level: string;
  audience: string;
  description: string;
  program: { module: string; duration: string; points: string[] }[];
  outcomes: string[];
};

export const formations: Formation[] = [
  {
    slug: "formation-ia",
    title: "Formation IA pour équipes",
    duration: "1 journée (7 heures)",
    format: "Présentiel (Bénin) ou remote",
    level: "Débutant à intermédiaire",
    audience: "Équipes métiers : marketing, RH, opérations, direction",
    description:
      "Une journée complète pour comprendre l'IA générative et l'utiliser concrètement sur vos tâches réelles. Chaque participant repart avec des prompts efficaces pour son métier et des réflexes de sécurité solides.",
    program: [
      {
        module: "Comprendre l'IA générative",
        duration: "1h30",
        points: [
          "Ce que ces modèles font bien, mal, et leurs limites réelles",
          "Panorama des outils : ChatGPT, Claude, Copilot, agents",
          "Coûts, données et confidentialité : ce qui arrive à vos informations",
        ],
      },
      {
        module: "Cas d'usage par métier",
        duration: "1h30",
        points: [
          "Marketing : contenu, campagnes, analyse client",
          "RH : annonces, tri, préparation d'entretiens",
          "Opérations : reporting, synthèses, veille",
        ],
      },
      {
        module: "Ateliers pratiques",
        duration: "2h30",
        points: [
          "Chaque participant automatise une tâche réelle de sa journée",
          "Prompt engineering : structure, itération, évaluation",
          "Construction d'une bibliothèque de prompts partagée",
        ],
      },
      {
        module: "Cadre d'usage et sécurité",
        duration: "1h",
        points: [
          "Quelles données peuvent être partagées, jamais",
          "Vérification des réponses et gestion des erreurs",
          "Charte d'usage de l'IA pour votre organisation",
        ],
      },
    ],
    outcomes: [
      "Utiliser ChatGPT, Claude et Copilot efficacement au quotidien",
      "Rédiger des prompts fiables et réutilisables",
      "Identifier les tâches de votre poste automatisables",
      "Appliquer des règles de sécurité claires",
    ],
  },
  {
    slug: "formation-claude",
    title: "Formation Claude",
    duration: "1 journée (7 heures)",
    format: "Remote ou présentiel",
    level: "Intermédiaire",
    audience: "Analystes, consultants, rédacteurs, chefs de projet",
    description:
      "Maîtriser Claude au quotidien : documents longs, analyse structurée, Projects pour organiser vos connaissances, artifacts pour produire des livrables et MCP pour connecter vos outils.",
    program: [
      {
        module: "Les fondamentaux de Claude",
        duration: "1h30",
        points: [
          "Choisir le bon modèle selon la tâche et le budget",
          "Structurer des prompts fiables et réutilisables",
          "Gérer les documents longs et l'analyse multi-sources",
        ],
      },
      {
        module: "Projects et artifacts",
        duration: "2h",
        points: [
          "Organiser un projet de travail avec instructions permanentes",
          "Produire des livrables : documents, tableaux, mini-applications",
          "Collaborer en équipe autour d'un projet Claude",
        ],
      },
      {
        module: "MCP : connecter Claude à vos outils",
        duration: "2h",
        points: [
          "Principe de Model Context Protocol",
          "Connecteurs utiles : drive, bases de données, API internes",
          "Sécurité : périmètres et credentials",
        ],
      },
      {
        module: "Atelier final",
        duration: "1h30",
        points: [
          "Chaque participant construit son projet Claude métier",
          "Revue croisée et amélioration des prompts",
        ],
      },
    ],
    outcomes: [
      "Utiliser Claude et les Projects pour vos flux de travail",
      "Produire des livrables de qualité avec les artifacts",
      "Comprendre quand et comment connecter vos outils via MCP",
    ],
  },
  {
    slug: "formation-claude-code",
    title: "Formation Claude Code",
    duration: "2 jours (14 heures)",
    format: "Remote ou présentiel",
    level: "Développeurs",
    audience: "Développeurs et équipes tech",
    description:
      "Deux jours pour intégrer Claude Code dans votre façon de coder : exploration de base de code, refactoring, tests, commits propres et agents spécialisés. Basé sur la pratique réelle de projets en production.",
    program: [
      {
        module: "Jour 1 — Prise en main",
        duration: "7h",
        points: [
          "Installation, configuration et règles de projet (CLAUDE.md)",
          "Explorer et comprendre une base de code existante",
          "Refactoring ciblé et écriture de tests",
          "Commits propres et revue du travail de l'agent",
        ],
      },
      {
        module: "Jour 2 — Usage avancé",
        duration: "7h",
        points: [
          "Agents spécialisés et sous-tâches parallèles",
          "Intégration CI : validation automatique du travail de l'agent",
          "Travail sur monorepo et codebases volumineuses",
          "Sécurité : périmètres, permissions, secrets",
        ],
      },
    ],
    outcomes: [
      "Intégrer Claude Code dans votre workflow quotidien",
      "Définir des règles de projet efficaces pour votre équipe",
      "Lancer des agents sur des tâches bien délimitées",
      "Garder le contrôle qualité sur le code généré",
    ],
  },
  {
    slug: "formation-microsoft-copilot",
    title: "Formation Microsoft Copilot",
    duration: "1 journée (7 heures)",
    format: "Remote ou présentiel",
    level: "Tous niveaux",
    audience: "Toute organisation utilisant Microsoft 365",
    description:
      "Tirer le meilleur de Microsoft Copilot dans Word, Excel, Outlook, Teams et PowerPoint : rédaction, analyse de données, synthèse de réunions et automatisation du quotidien, avec les règles de gouvernance qui vont avec.",
    program: [
      {
        module: "Copilot dans Word et PowerPoint",
        duration: "1h45",
        points: [
          "Rédiger, reformuler et synthétiser des documents",
          "Créer des présentations à partir de vos notes",
        ],
      },
      {
        module: "Copilot dans Excel",
        duration: "1h45",
        points: [
          "Formules, analyse de données et visualisations assistées",
          "Nettoyage et mise en forme de jeux de données",
        ],
      },
      {
        module: "Copilot dans Outlook et Teams",
        duration: "1h45",
        points: [
          "Préparer et résumer les réunions",
          "Traiter la boîte mail : priorisation et brouillons",
        ],
      },
      {
        module: "Gouvernance et adoption",
        duration: "1h45",
        points: [
          "Données, permissions et confidentialité dans M365",
          "Plan d'adoption : rituels, usages champions, mesure",
        ],
      },
    ],
    outcomes: [
      "Utiliser Copilot dans les 5 applications M365 principales",
      "Gagner du temps sur les tâches bureautiques récurrentes",
      "Déployer des règles d'usage saines dans votre organisation",
    ],
  },
];
