export type Secteur = {
  slug: string;
  name: string;
  description: string;
  challenges: string[];
  solutions: string[];
  kpis: string[];
};

export const secteurs: Secteur[] = [
  {
    slug: "private-equity",
    name: "Private Equity",
    description:
      "Accélérez la due diligence, le suivi de portefeuille et le reporting investisseurs avec des outils alimentés par l'IA.",
    challenges: [
      "Analyser des data rooms volumineuses en un temps limité",
      "Produire un reporting portfolio mensuel sans y passer des jours",
      "Capitaliser la connaissance entre fonds et équipes",
    ],
    solutions: [
      "Assistant RAG sur les data rooms : synthèses sourcées et citations",
      "Automatisation du reporting portfolio et des KPI",
      "Base de connaissances interne des dossiers et leçons apprises",
    ],
    kpis: ["Due diligence 2x plus rapide", "Reporting mensuel automatisé", "Zéro ressaisie entre outils"],
  },
  {
    slug: "assurance",
    name: "Assurance",
    description:
      "Automatisez la gestion des sinistres, la rédaction de contrats et le support client avec des assistants fiables et traçables.",
    challenges: [
      "Temps de traitement des sinistres trop long",
      "Demandes clients répétitives qui saturent le support",
      "Documents de police longs et difficiles à exploiter",
    ],
    solutions: [
      "Extraction automatique des données de sinistres depuis les documents",
      "Assistant client de premier niveau avec escalade humaine",
      "RAG sur les conditions générales et la réglementation",
    ],
    kpis: ["Temps de traitement -40 %", "Support : 60 % de réponses autonomes", "Zéro erreur de saisie manuelle"],
  },
  {
    slug: "finance",
    name: "Finance",
    description:
      "De la conformité à l'analyse de dossiers de crédit : des systèmes IA qui accélèrent les décisions sans sacrifier la rigueur.",
    challenges: [
      "Analyse manuelle de dossiers longs et sensibles",
      "Veille réglementaire permanente à suivre",
      "Processus de conformité chronophages et répétitifs",
    ],
    solutions: [
      "Pré-analyse des dossiers de crédit par IA avec scoring",
      "Assistant de veille réglementaire avec résumés quotidiens",
      "Automatisation des contrôles de conformité récurrents",
    ],
    kpis: ["Analyse de dossier -50 % de temps", "Veille quotidienne automatisée", "Piste d'audit complète"],
  },
  {
    slug: "btp",
    name: "BTP",
    description:
      "Chantiers, devis, rapports et coordination : l'IA qui remet de l'ordre dans les flux documentaires du BTP.",
    challenges: [
      "Devis et rapports de chantier rédigés à la main",
      "Documents dispersés entre le terrain et le bureau",
      "Suivi fournisseurs et comparaison de prix fastidieuse",
    ],
    solutions: [
      "Génération assistée des devis et des rapports de chantier",
      "Portail centralisé documents + photos + validations",
      "Comparaison automatique des devis fournisseurs",
    ],
    kpis: ["Devis générés 3x plus vite", "Un seul référentiel documentaire", "Écarts de prix détectés à +8 %"],
  },
  {
    slug: "retail",
    name: "Retail & e-commerce",
    description:
      "Support, fiches produits, prévisions et fidélisation : des automatisations qui augmentent le chiffre d'affaires.",
    challenges: [
      "Support client saturé sur les canaux WhatsApp et email",
      "Fiches produits à rédiger pour des centaines de références",
      "Prévisions de stocks approximatives",
    ],
    solutions: [
      "Assistant WhatsApp de support et de qualification des commandes",
      "Génération assistée des fiches produits multilingues",
      "Automatisation des alertes de réapprovisionnement",
    ],
    kpis: ["1 200 leads/mois qualifiés automatiquement", "Fiches produits 5x plus rapides", "Ruptures de stock -30 %"],
  },
  {
    slug: "sante",
    name: "Santé",
    description:
      "Des outils sobres et sécurisés pour les établissements : prise de rendez-vous, gestion documentaire et suivi patients.",
    challenges: [
      "Gestion manuelle des rendez-vous et des rappels",
      "Documents patients dispersés et non centralisés",
      "Pression administrative sur les équipes soignantes",
    ],
    solutions: [
      "Automatisation des rendez-vous, rappels et confirmations",
      "Base documentaire sécurisée avec recherche sémantique",
      "Réduction des tâches administratives par l'IA",
    ],
    kpis: ["Rappels 100 % automatisés", "Recherche documentaire en secondes", "-5h d'admin/semaine/équipe"],
  },
  {
    slug: "energie",
    name: "Énergie",
    description:
      "Suivi des installations, rapports réglementaires et maintenance : des systèmes d'information qui tiennent la charge.",
    challenges: [
      "Rapports d'exploitation réglementaires à produire régulièrement",
      "Suivi de maintenance réactif sur des sites multiples",
      "Données techniques hétérogènes et mal structurées",
    ],
    solutions: [
      "Génération automatique des rapports réglementaires",
      "Tableau de bord consolidé multi-sites",
      "Assistant RAG sur la documentation technique",
    ],
    kpis: ["Rapports produits en 1 clic", "Vision multi-sites temps réel", "Documentation instantanément consultable"],
  },
  {
    slug: "editeurs-logiciels",
    name: "Éditeurs de logiciels",
    description:
      "Accélérez votre roadmap avec une équipe d'ingénierie externe : fonctionnalités, IA intégrée, qualité et sécurité.",
    challenges: [
      "Backlog qui s'allonge plus vite que la capacité de l'équipe",
      "Ajouter une fonctionnalité IA sans recruter d'expert",
      "Dette technique et sécurité à garder sous contrôle",
    ],
    solutions: [
      "Renfort d'ingénierie Next.js/TypeScript au forfait",
      "Intégration d'assistants IA dans votre produit (OpenAI, Claude)",
      "Audits de sécurité réguliers de votre application",
    ],
    kpis: ["Time-to-market -35 %", "Fonctionnalité IA livrée en 6 semaines", "Zéro faille critique résiduelle"],
  },
  {
    slug: "conseil-services",
    name: "Conseil & services professionnels",
    description:
      "Cabinets de conseil, comptables, juridiques : capitalisez votre expertise et automatisez la production de livrables.",
    challenges: [
      "Livrables client rédigés de zéro à chaque mission",
      "Connaissance d'expertise non capitalisée entre consultants",
      "Administrative lourde : comptes rendus, suivis, relances",
    ],
    solutions: [
      "Bibliothèque de livrables assistée par IA, nourrie de vos missions",
      "Assistant RAG sur votre expertise et vos anciens dossiers",
      "Automatisation des comptes rendus et des relances",
    ],
    kpis: ["Livrables 40 % plus rapides", "Expertise réutilisable instantanément", "Relances 100 % automatiques"],
  },
];

export type CaseStudy = {
  slug: string;
  title: string;
  clientName: string;
  category: string;
  year: number;
  summary: string;
  metrics: Record<string, string>;
  stack: string[];
  featured: boolean;
  context: string;
  architecture: string[];
  security: string[];
  results: string[];
  preview: "kanban" | "cvscore" | "dashboard" | "scan" | "chat" | "rag";
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "stagetrack",
    title: "StageTrack — plateforme de suivi des stages",
    clientName: "Institut universitaire",
    category: "EdTech / Plateforme SaaS",
    year: 2025,
    summary:
      "Plateforme complète de suivi des stages : dépôts de rapports en ligne, validations par les encadrants, génération de rapports PDF et tableau de bord pour l'administration. 148 étudiants accompagnés en une session.",
    metrics: { "Étudiants accompagnés": "148", "Rapports traités": "600+", "Tâches manuelles en moins": "-70 %" },
    stack: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS"],
    featured: true,
    context:
      "L'institut gérait 148 stages par an avec des classeurs papier et des emails : les rapports circulaient en pièce jointe, les encadrants perdaient les versions, et l'administration reconstruisait à la main un tableau de suivi dans Excel. Trois semaines avant la session de l'année suivante, la direction voulait un outil unique — sans interrompre l'activité en cours.",
    architecture: [
      "Next.js 15 (App Router) avec rendu serveur et contrôle d'accès par rôles : étudiant, encadrant, administration",
      "PostgreSQL + Prisma : modèles Student, Internship, Report, Review avec versionnement des dépôts",
      "Dépôt de rapports avec historique de versions et validation en un clic par l'encadrant",
      "Génération de rapports PDF côté serveur (modèle institutionnel avec en-tête officiel)",
      "Tableau de bord administration : progression par promotion, retards, taux de validation",
      "Déploiement Docker sur VPS, sauvegardes quotidiennes chiffrées",
    ],
    security: [
      "Contrôle d'accès vérifié en base à chaque requête (test IDOR systématique sur les 42 routes) : un étudiant ne peut lire que son propre dossier",
      "Uploads restreints par type MIME et taille, fichiers stockés hors du dossier public avec URLs signées à durée limitée",
      "Sessions httpOnly signées HMAC et rate limiting sur toutes les routes d'authentification",
      "Pic de charge absorbé : 148 utilisateurs simultanés le jour du dépôt final, sans dégradation mesurée",
    ],
    results: [
      "148 étudiants accompagnés en une session sans un seul classeur papier",
      "600+ rapports déposés et validés en ligne, avec historique complet",
      "Temps des tâches manuelles administratives réduit de 70 %",
      "Adoption immédiate : les encadrants ont validé depuis leur téléphone pendant les congés",
    ],
    preview: "kanban",
  },
  {
    slug: "nexirole",
    title: "NexiRole — recrutement assisté par IA",
    clientName: "Cabinet RH",
    category: "RH / Recrutement",
    year: 2025,
    summary:
      "Plateforme de recrutement avec tri automatique des CV par IA, scoring de compatibilité poste-candidat et planification d'entretiens intégrée. Le temps de tri des candidatures a été divisé par cinq.",
    metrics: { "CV triés automatiquement": "2 500+", "Temps de tri économisé": "-80 %" },
    stack: ["Next.js", "OpenAI", "PostgreSQL", "Prisma"],
    featured: true,
    context:
      "Le cabinet recevait jusqu'à 80 CV par offre publiée et triait tout à la main : une semaine de travail par recrutement, avec des biais inévitables (les CV arrivés à 23h étaient lus en dernier). La directrice RH voulait un tri cohérent, explicable et rapide — sans jamais exclure automatiquement un candidat sans revue humaine.",
    architecture: [
      "Ingestion des CV (PDF) avec extraction structurée : expérience, formation, compétences",
      "Scoring de compatibilité poste-candidat par IA, avec justification textuelle pour chaque critère",
      "File de tri pour les recruteurs : score, justification, actions (pré-selectionner, rejeter avec motif)",
      "Planification d'entretiens intégrée (créneaux, confirmations email automatiques)",
      "Next.js + PostgreSQL/Prisma, appels OpenAI en confidentialité maximale (zéro entraînement)",
      "Tableau de bord par offre : entonnoir de candidatures, délais moyens, source des candidatures",
    ],
    security: [
      "Données personnelles des candidats : minimisation stricte (aucune donnée de santé, d'âge ou d'origine extraite ou stockée)",
      "Le score IA n'exclut jamais un candidat : il ne fait qu'ordonner la file de revue humaine — exigence écrite dans le contrat",
      "Droit à l'effacement RGPD opérationnel : suppression complète du CV, de l'extraction et du score sur demande",
      "CV stockés hors dossier public, URLs signées à durée limitée, journal d'accès par recruteur",
    ],
    results: [
      "2 500+ CV triés automatiquement depuis le lancement",
      "Temps de tri divisé par cinq : d'une semaine à quelques heures par offre",
      "Justifications textuelles relues par les recruteurs : le scoring est devenu un outil d'argumentation, pas une boîte noire",
      "Délai moyen de première réponse au candidat réduit de 9 jours à 48 heures",
    ],
    preview: "cvscore",
  },
  {
    slug: "ovyxora",
    title: "Ovyxora — gestion opérationnelle SaaS",
    clientName: "PME multi-sites",
    category: "SaaS métier",
    year: 2024,
    summary:
      "Application de gestion opérationnelle : tableaux de bord temps réel, rôles et permissions granulaires (RBAC), rapports automatisés et suivi multi-sites. Disponibilité maintenue à 99,9 % en production.",
    metrics: { Utilisateurs: "120", Disponibilité: "99,9 %" },
    stack: ["Next.js", "PostgreSQL", "Docker", "Tailwind CSS"],
    featured: true,
    context:
      "Une PME exploitant plusieurs sites pilotait ses opérations avec des fichiers Excel envoyés par WhatsApp chaque soir : le reporting consolidé n'existait pas, les erreurs de ressaisie étaient constantes et chaque départ d'employé faisait perdre de l'information. Il fallait un outil central avec des permissions précises par site et par rôle.",
    architecture: [
      "Architecture multi-sites : chaque opération rattachée à un site, consolidation au niveau du siège",
      "RBAC granulaire : opérateur (son site), responsable (son périmètre), direction (tout, en lecture consolidée)",
      "Tableaux de bord temps réel agrégés en base (vues matérialisées rafraîchies périodiquement)",
      "Rapports automatisés hebdomadaires générés et distribués par email",
      "Next.js + PostgreSQL sous Docker, sauvegardes quotidiennes, supervision de disponibilité",
      "Portail Client Webgiverse pour le suivi des évolutions post-lancement",
    ],
    security: [
      "Permissions vérifiées à chaque requête en base (jamais dans l'interface uniquement) — testées par campagne IDOR sur l'ensemble des routes",
      "Journal d'audit des actions sensibles (modifications de stock, annulations) : auteur, horodatage, valeur avant/après",
      "Chiffrement au repos de la base et sauvegardes restaurées sur test trimestriel",
      "Disponibilité 99,9 % mesurée depuis le lancement : supervision avec alertes en dehors des heures ouvrées",
    ],
    results: [
      "120 utilisateurs actifs sur tous les sites, adoption sans formation lourde",
      "99,9 % de disponibilité maintenue en production depuis le lancement",
      "Reporting consolidé disponible en temps réel au lieu du lendemain matin",
      "Zéro ressaisie entre les sites : les écarts détectés à la consolidation ont chuté de façon mesurable",
    ],
    preview: "dashboard",
  },
  {
    slug: "faillelab",
    title: "FailleLab — entraînement à la sécurité web",
    clientName: "Projet interne Webgiverse",
    category: "Cybersécurité",
    year: 2024,
    summary:
      "Plateforme d'entraînement à la sécurité web : 30 challenges OWASP progressifs, scoring des participants et correction guidée pas à pas. Utilisée pour former les développeurs aux bonnes pratiques.",
    metrics: { "Challenges disponibles": "30", Couverture: "OWASP Top 10" },
    stack: ["Next.js", "Docker", "PostgreSQL"],
    featured: false,
    context:
      "Nos audits révélaient toujours les mêmes failles : IDOR, injections, configuration. Les développeurs connaissaient les noms des vulnérabilités sans jamais les avoir exploitées. Nous avons construit FailleLab pour nos clients et nos équipes : apprendre la sécurité en attaquant, pas en écoutant.",
    architecture: [
      "30 challenges isolés dans des environnements Docker jetables (un environnement par participant, réinitialisable)",
      "Parcours progressifs couvrant l'OWASP Top 10 : IDOR, injection SQL, XSS, authentification, configuration",
      "Scoring et progression par participant, avec temps passé et indices utilisés",
      "Correction guidée pas à pas après réussite : la faille, l'exploit, puis le correctif avec extrait de code",
      "Next.js + PostgreSQL, orchestration Docker des instances de challenge",
    ],
    security: [
      "Les environnements de challenge sont totalement isolés du reste de l'infrastructure (réseau dédié, quotas CPU/mémoire)",
      "Réinitialisation automatique après chaque session : aucun état persistant entre participants",
      "Aucune donnée réelle dans les challenges : uniquement des données fictives crédibles",
      "La plateforme elle-même est auditée avec le même playbook que nos projets clients",
    ],
    results: [
      "30 challenges couvrant l'OWASP Top 10, utilisés en formation client et en interne",
      "Corrections guidées pas à pas : chaque faille exploitée se termine par son correctif en code",
      "Adopté comme support de la formation « Sécurité pour développeurs » de Webgiverse",
      "La checklist sécurité de nos projets clients s'appuie directement sur les patterns enseignés",
    ],
    preview: "scan",
  },
  {
    slug: "bot-whatsapp-leads",
    title: "Bot WhatsApp — qualification des leads",
    clientName: "Agence commerciale B2B",
    category: "Assistant IA / Automatisation",
    year: 2025,
    summary:
      "Assistant WhatsApp qui répond aux prospects 24h/24, pose les questions de qualification, calcule un score d'intention et pousse chaque lead dans le CRM avec un résumé pour le commercial.",
    metrics: { "Leads traités par mois": "1 200", "Score de qualification": "94 %" },
    stack: ["n8n", "WhatsApp Business API", "OpenAI"],
    featured: true,
    context:
      "L'agence perdait des prospects chaque nuit : les messages WhatsApp arrivés après 18h étaient traités le lendemain — quand le prospect n'avait pas déjà contacté un concurrent. Les commerciaux passaient aussi 12 heures par semaine à répondre aux mêmes questions de qualification avant de savoir si le prospect était sérieux.",
    architecture: [
      "WhatsApp Business API connectée à n8n : déclencheur sur chaque message entrant",
      "Agent IA de qualification : pose les 5 questions de qualification dans l'ordre, gère les digressions naturelles",
      "Scoring d'intention calculé à partir des réponses (budget, délai, décideur, volume, urgence)",
      "Fiche lead poussée dans le CRM avec transcription complète et résumé pour le commercial",
      "Escalade immédiate vers un humain si le prospect demande un prix ferme ou exprime une insatisfaction",
      "Tableau de bord hebdomadaire : volumes, taux de qualification, temps de première réponse",
    ],
    security: [
      "Le bot n'annonce jamais de prix ferme ni de remise : toute négociation passe au commercial (garde-fou écrit)",
      "Consentement opt-in tracé avant toute suite de la conversation automatisée",
      "Aucune donnée de paiement ne circule dans la conversation ni vers les modèles d'IA",
      "Journal complet des conversations conservé pour preuve commerciale et audit qualité",
    ],
    results: [
      "1 200 leads traités par mois, avec une première réponse en moins de 10 secondes, jour et nuit",
      "Score de qualification validé par les commerciaux : 94 % des leads poussés au CRM jugés pertinents",
      "Commerciaux ne travaillent plus que sur des prospects chauds, avec un résumé déjà rédigé",
      "Zéro lead perdu la nuit : le pic d'activité entre 20h et 23h est désormais capté",
    ],
    preview: "chat",
  },
  {
    slug: "assistant-rag-documentaire",
    title: "Assistant RAG — base documentaire interne",
    clientName: "Cabinet de conseil",
    category: "Assistant IA / RAG",
    year: 2025,
    summary:
      "Assistant connecté à la base documentaire interne : réponses sourcées et citées, recherche sémantique sur des milliers de documents. 87 % des questions trouvent leur réponse sans intervention humaine.",
    metrics: { "Réponses autonomes": "87 %", "Temps de recherche en moins": "-60 %", "Temps économisé": "12 h/semaine" },
    stack: ["Claude", "RAG", "pgvector", "Next.js"],
    featured: false,
    context:
      "Le cabinet accumulait des années de livrables, de notes de mission et de méthodologies répartis entre Notion, Google Drive et des archives PDF. Chaque nouvelle mission repartait de zéro : les consultants passaient environ 12 heures par semaine à chercher un document existant ou à reconstituer une méthode déjà formalisée ailleurs.",
    architecture: [
      "Ingestion multi-sources (Notion, Drive, PDF) avec découpage par sections et métadonnées (auteur, date, mission)",
      "Index de recherche sémantique PostgreSQL + pgvector, cloisonné par mission (un espace par client)",
      "Assistant Claude en RAG strict : réponse uniquement à partir des passages retrouvés, citations obligatoires",
      "« Je ne sais pas » explicite + escalade quand aucun passage pertinent n'est trouvé",
      "Interface de recherche avec filtres (mission, type de document, date) et historique de questions",
      "Ré-indexation automatique à chaque modification de document source",
    ],
    security: [
      "Cloisonnement strict par mission : un consultant ne peut interroger que les espaces auxquels son rôle donne droit (vérifié en base)",
      "API de modèle configurées en confidentialité maximale : zéro entraînement, aucune rétention côté fournisseur",
      "Suppression RGPD opérationnelle : retirer un document retire aussi tous ses passages de l'index",
      "Chaque réponse journalisée avec ses sources pour vérification et piste d'audit",
    ],
    results: [
      "87 % des questions résolues sans intervention humaine, sur un pilote de 10 consultants",
      "12 heures de recherche économisées par semaine et par consultant (mesuré avant/après sur les mêmes types de questions)",
      "Temps de recherche réduit de 60 % : les réponses arrivent avec document, page et passage cité",
      "Le taux d'autonomie publié chaque semaine a adopté l'outil sans injonction : la fiabilité a fait l'adoption",
    ],
    preview: "rag",
  },
];

export const liveTaskDeck = {
  agentName: "@Webgiverse Agent",
  subtitle: "Trois agents tournent en ce moment pour un client. Regardez-les travailler, validez leurs résultats.",
  tasks: [
    {
      id: "lead-whatsapp",
      title: "Qualification d'un lead WhatsApp",
      source: "WhatsApp — message entrant",
      result: "Score 94 %",
      resultTone: "success" as const,
      steps: [
        "Lecture du message entrant",
        "Recherche du prospect dans le CRM",
        "Scoring d'intention par l'IA",
        "Réponse personnalisée envoyée",
      ],
    },
    {
      id: "audit-api",
      title: "Audit de sécurité API",
      source: "Portail Client — mission planifiée",
      result: "Faille IDOR détectée",
      resultTone: "warning" as const,
      steps: [
        "Cartographie des endpoints",
        "Tests d'autorisation (IDOR)",
        "Scan des dépendances",
        "Rapport priorisé généré",
      ],
    },
    {
      id: "devis-0412",
      title: "Demande de devis fournisseur #0412",
      source: "Email — pièce jointe reçue",
      result: "+8 % vs historique",
      resultTone: "warning" as const,
      steps: [
        "Extraction des lignes du devis",
        "Comparaison avec l'historique",
        "Calcul de l'écart de prix",
        "Synthèse envoyée à l'équipe",
      ],
    },
    {
      id: "rapprochement",
      title: "Rapprochement de factures",
      source: "Tâche mensuelle récurrente",
      result: "12 factures réconciliées",
      resultTone: "success" as const,
      steps: [
        "Import des factures du mois",
        "Matching avec les paiements",
        "Détection des écarts",
        "Rapport comptable déposé",
      ],
    },
  ],
};

export const integrations: string[] = [
  "WhatsApp",
  "Slack",
  "Notion",
  "Stripe",
  "Gmail",
  "HubSpot",
  "PostgreSQL",
  "GitHub",
  "Google Drive",
  "Microsoft Teams",
  "Zapier",
  "Airtable",
];

export const techStack: string[] = [
  "Next.js",
  "React",
  "TypeScript",
  "PostgreSQL",
  "Prisma",
  "Tailwind CSS",
  "OpenAI",
  "Claude",
  "n8n",
  "WhatsApp API",
  "Docker",
  "Vercel",
];

export const workSteps = [
  {
    number: "01",
    title: "Audit & cadrage",
    duration: "Semaine 1",
    description:
      "Atelier gratuit de 45 minutes à 1 heure : nous cartographions vos objectifs, vos processus et vos contraintes. Vous recevez une proposition chiffrée et un périmètre clair, sans engagement.",
    points: ["Atelier de cadrage gratuit", "Spécification écrite et chiffrée", "Choix des priorités et des indicateurs"],
  },
  {
    number: "02",
    title: "Développement & itérations",
    duration: "Semaines 2 à 6 (selon projet)",
    description:
      "Nous développons par itérations courtes avec des démonstrations hebdomadaires. Le Portail Client Webgiverse vous donne une visibilité totale : avancement, livrables, échanges et validation à chaque étape.",
    points: ["Démonstrations hebdomadaires", "Portail Client avec avancement en temps réel", "Validations à chaque itération"],
  },
  {
    number: "03",
    title: "Déploiement & Portail Client",
    duration: "Semaine finale + suivi",
    description:
      "Mise en production sécurisée, formation de vos équipes, documentation complète et transfert. Vous repartez avec un produit opérationnel, le code 100 % à votre nom et un suivi post-lancement.",
    points: ["Mise en production sécurisée", "Formation et documentation complètes", "Maintenance et évolutions en option"],
  },
];

export const securityPoints = [
  {
    title: "Contrôle d'accès par rôles (RBAC)",
    description:
      "Chaque utilisateur ne voit que ce qui le concerne : espaces client et administrateur strictement séparés, permissions vérifiées côté serveur sur chaque requête.",
  },
  {
    title: "Standards OWASP & RGPD",
    description:
      "Validation stricte de toutes les entrées, requêtes paramétrées, en-têtes de sécurité, minimisation des données collectées et droit à l'effacement.",
  },
  {
    title: "Zéro entraînement sur vos données",
    description:
      "Vos données ne sont jamais utilisées pour entraîner des modèles tiers. Les intégrations IA sont configurées avec la confidentialité maximale disponible.",
  },
  {
    title: "Code 100 % à vous",
    description:
      "À la fin du projet, le code source complet est déposé dans un dépôt Git à votre nom, avec la documentation. Aucun verrouillage propriétaire.",
  },
  {
    title: "Sauvegardes & supervision",
    description:
      "Sauvegardes quotidiennes chiffrées, supervision des applications en production et procédures de restauration testées.",
  },
  {
    title: "Confidentialité contractuelle",
    description:
      "Clause de confidentialité (NDA) systématique sur demande, clauses de propriété intellectuelle explicites dans chaque contrat.",
  },
];

export type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "En une session, StageTrack a accompagné 148 étudiants sans un seul classeur papier. Les validations des encadrants, qui prenaient des semaines, se font maintenant en quelques clics.",
    author: "A. Dossou",
    role: "Responsable pédagogique — StageTrack",
  },
  {
    quote:
      "Le tri automatique des CV nous a rendu nos journées. Ce qui prenait une semaine de tri manuel se fait en quelques heures, avec un scoring que nos recruteurs apprennent à décrypter.",
    author: "M. Kponou",
    role: "Directrice RH — NexiRole",
  },
  {
    quote:
      "Le Portail Client est ce que nous avons préféré : à chaque démo hebdomadaire, nous savions exactement où en était le projet. Livraison dans les temps, documentation impeccable.",
    author: "S. Agbodjan",
    role: "Directrice des opérations — Ovyxora",
  },
  {
    quote:
      "Le bot WhatsApp qualifie plus de 1 200 leads par mois avec un score de fiabilité impressionnant. Nos commerciaux ne travaillent plus que sur des prospects chauds.",
    author: "K. Amoussou",
    role: "Directeur commercial — agence B2B",
  },
];

export type Faq = { question: string; answer: string };

export const faq: Faq[] = [
  {
    question: "Combien coûte un projet chez Webgiverse ?",
    answer:
      "Chaque projet fait l'objet d'une proposition chiffrée après l'audit de cadrage gratuit. En ordre de grandeur : un site vitrine ou landing page démarre autour de quelques centaines de milliers de FCFA, un SaaS métier ou un assistant IA se chiffre en fonction du périmètre, et les automatisations démarrent souvent en dessous d'un mois de développement. Vous recevez toujours un devis détaillé par poste avant tout engagement.",
  },
  {
    question: "Quels sont les délais moyens ?",
    answer:
      "Landing page ou site vitrine : 2 à 3 semaines. Automatisation ou assistant IA : 1 à 4 semaines. Plateforme SaaS complète : 6 à 12 semaines selon le périmètre. Les démonstrations hebdomadaires via le Portail Client vous permettent de suivre chaque étape en temps réel.",
  },
  {
    question: "Le code m'appartient-il vraiment ?",
    answer:
      "Oui, à 100 %. À la livraison, vous recevez le code source complet dans un dépôt Git à votre nom, la documentation technique et le guide d'administration. Aucun verrouillage propriétaire : vous pouvez faire évoluer le produit avec nous ou avec n'importe quelle autre équipe.",
  },
  {
    question: "Mes données sont-elles en sécurité ?",
    answer:
      "Nous appliquons les standards OWASP (validation stricte des entrées, contrôle d'accès par rôles, requêtes paramétrées, en-têtes de sécurité) et les principes du RGPD (minimisation, droit à l'effacement). Vos données ne sont jamais utilisées pour entraîner des modèles tiers, et une clause de confidentialité est signée sur demande.",
  },
  {
    question: "Travaillez-vous en dehors du Bénin ?",
    answer:
      "Oui. Nous sommes basés à Cotonou, Abomey-Calavi et Lokossa, et nous travaillons en remote avec des clients locaux et internationaux. Les fuseaux horaires sont gérés dans le planning, et le Portail Client garde tout centralisé quel que soit votre fuseau.",
  },
  {
    question: "Quelles technologies utilisez-vous ?",
    answer:
      "Next.js, React, TypeScript et Tailwind CSS pour le front ; PostgreSQL et Prisma pour les données ; OpenAI et Claude pour l'IA ; n8n pour l'automatisation ; Docker et Vercel pour le déploiement. Nous choisissons des technologies éprouvées et documentées, jamais exotiques, pour que votre produit reste maintenable pendant des années.",
  },
  {
    question: "Comment je suis mon projet au quotidien ?",
    answer:
      "Grâce au Portail Client Webgiverse : un espace sécurisé où vous voyez l'avancement en pourcentage, les livrables déposés, les échanges et les validations à faire. Chaque itération se termine par une démonstration hebdomadaire.",
  },
  {
    question: "Assurez-vous la maintenance après le lancement ?",
    answer:
      "Oui, via des forfaits de maintenance et d'évolution : corrections, mises à jour de sécurité, supervision et petites évolutions mensuelles. Le contrat de maintenance est proposé à la livraison et reste optionnel : le produit vous appartient.",
  },
];

export type AiTool = {
  name: string;
  category: string;
  description: string;
  pricing: string;
  url: string;
  tags: string[];
};

export const aiTools: AiTool[] = [
  { name: "ChatGPT", category: "LLM", description: "Assistant généraliste d'OpenAI pour rédaction, analyse et brainstorming.", pricing: "Gratuit / Plus 20 $/mois", url: "https://chatgpt.com", tags: ["IA générative", "Rédaction"] },
  { name: "Claude", category: "LLM", description: "Assistant d'Anthropic, excellent pour les documents longs et le raisonnement structuré.", pricing: "Gratuit / Pro 20 $/mois", url: "https://claude.ai", tags: ["IA générative", "Analyse"] },
  { name: "Perplexity", category: "LLM", description: "Moteur de réponse IA avec sources citées, idéal pour la veille.", pricing: "Gratuit / Pro 20 $/mois", url: "https://perplexity.ai", tags: ["Recherche", "Veille"] },
  { name: "Gemini", category: "LLM", description: "Assistant de Google, intégré à l'écosystème Workspace et fort sur le multimodal.", pricing: "Gratuit / Advanced ~20 $/mois", url: "https://gemini.google.com", tags: ["Multimodal", "Workspace"] },
  { name: "Mistral Le Chat", category: "LLM", description: "Assistant du champion européen, rapide et bien positionné sur le français.", pricing: "Gratuit / Pro ~15 €/mois", url: "https://chat.mistral.ai", tags: ["Europe", "Rédaction"] },
  { name: "n8n", category: "Automatisation", description: "Plateforme d'automatisation auto-hébergée avec nœuds IA et agents.", pricing: "Gratuit (self-hosted) / Cloud dès 20 €/mois", url: "https://n8n.io", tags: ["Workflows", "Agents"] },
  { name: "Make", category: "Automatisation", description: "Automatisation visuelle no-code avec des milliers d'intégrations.", pricing: "Gratuit / dès 9 $/mois", url: "https://make.com", tags: ["No-code", "Intégrations"] },
  { name: "Zapier", category: "Automatisation", description: "Le plus grand catalogue d'intégrations pour connecter vos outils.", pricing: "Gratuit / dès 19,99 $/mois", url: "https://zapier.com", tags: ["No-code", "Intégrations"] },
  { name: "WhatsApp Business API", category: "Automatisation", description: "Canal officiel pour assistants et notifications WhatsApp à l'échelle.", pricing: "Par conversation", url: "https://business.whatsapp.com", tags: ["Messaging", "Support"] },
  { name: "Claude Code", category: "Développement", description: "Agent de code en ligne de commande d'Anthropic : refactoring, tests, documentation.", pricing: "Inclus dans les plans Claude payants", url: "https://claude.com/product/claude-code", tags: ["CLI", "Agents"] },
  { name: "GitHub Copilot", category: "Développement", description: "Complétion de code IA intégrée à VS Code et GitHub.", pricing: "dès 10 $/mois", url: "https://github.com/features/copilot", tags: ["IDE", "Complétion"] },
  { name: "Cursor", category: "Développement", description: "Éditeur de code IA avec chat basé sur votre base de code.", pricing: "Gratuit / Pro 20 $/mois", url: "https://cursor.com", tags: ["IDE", "Chat"] },
  { name: "Codex / OpenAI API", category: "Développement", description: "API OpenAI pour intégrer génération, extraction et classification dans vos produits.", pricing: "À l'usage (tokens)", url: "https://platform.openai.com", tags: ["API", "Produit"] },
  { name: "v0", category: "Design", description: "Génération d'interfaces React/Tailwind à partir d'un prompt, prêtes à raffiner.", pricing: "Gratuit / Premium dès 20 $/mois", url: "https://v0.dev", tags: ["UI", "Prototypage"] },
  { name: "Figma AI", category: "Design", description: "Assistance à la conception dans Figma : mise en page, renommage, prototypes.", pricing: "Inclus dans les plans Figma payants", url: "https://www.figma.com", tags: ["Design system", "Maquettes"] },
  { name: "Midjourney", category: "Design", description: "Génération d'images de haute qualité pour vos supports marketing.", pricing: "dès 10 $/mois", url: "https://www.midjourney.com", tags: ["Images", "Marketing"] },
  { name: "Microsoft Copilot", category: "Productivité", description: "Copilote intégré à Word, Excel, Outlook et Teams pour Microsoft 365.", pricing: "dès 20 $/utilisateur/mois", url: "https://copilot.microsoft.com", tags: ["Bureautique", "M365"] },
  { name: "Notion AI", category: "Productivité", description: "Rédaction, résumés et recherche intégrés à Notion.", pricing: "Add-on 10 $/membre/mois", url: "https://www.notion.com/product/ai", tags: ["Notes", "Wiki"] },
  { name: "Otter.ai", category: "Productivité", description: "Transcription et résumés automatiques de vos réunions.", pricing: "Gratuit limité / dès 8,33 $/mois", url: "https://otter.ai", tags: ["Réunions", "Transcription"] },
  { name: "Gamma", category: "Productivité", description: "Génération de présentations et documents structurés à partir d'un plan.", pricing: "Gratuit / Plus dès 10 $/mois", url: "https://gamma.app", tags: ["Présentations", "Documents"] },
  { name: "OWASP ZAP", category: "Sécurité", description: "Scanner open-source de vulnérabilités web : premier réflexe avant tout lancement.", pricing: "Gratuit (open-source)", url: "https://www.zaproxy.org", tags: ["Scan", "OWASP"] },
  { name: "Burp Suite", category: "Sécurité", description: "Le standard des tests d'intrusion web manuels et semi-automatisés.", pricing: "Community gratuit / Pro ~449 $/an", url: "https://portswigger.net/burp", tags: ["Pentest", "Proxy"] },
  { name: "Snyk", category: "Sécurité", description: "Analyse des vulnérabilités de dépendances et du code, intégrée à la CI.", pricing: "Gratuit limité / plans équipes", url: "https://snyk.io", tags: ["Dépendances", "CI"] },
  { name: "FailleLab", category: "Sécurité", description: "La plateforme d'entraînement OWASP de Webgiverse : 30 challenges progressifs avec corrections guidées.", pricing: "Via nos formations sécurité", url: "https://webgiverse.com/services/audit-securite-web", tags: ["Formation", "OWASP"] },
];

export type Guide = {
  title: string;
  description: string;
  readTime: string;
  tag: string;
  outline: string[];
};

export const guides: Guide[] = [
  {
    title: "Guide 2026 : automatiser son PME avec l'IA",
    description: "Les 10 automatisations qui rapportent le plus, classées par effort et par gain, avec des exemples chiffrés.",
    readTime: "12 min",
    tag: "Automatisation",
    outline: [
      "Comment estimer le coût réel d'une tâche répétitive",
      "Les 10 automatisations classées par retour sur investissement",
      "Trois cas béninois chiffrés : WhatsApp, factures, reporting",
      "La check-list de mise en production d'un workflow",
    ],
  },
  {
    title: "Le RAG expliqué simplement",
    description: "Comment un assistant peut répondre avec vos documents, et pourquoi les réponses sourcées changent tout.",
    readTime: "8 min",
    tag: "Assistant IA",
    outline: [
      "Le problème : un LLM ne connaît pas vos documents",
      "Le principe : chercher d'abord, répondre ensuite",
      "Pourquoi exiger des citations change la confiance",
      "Les 5 pièges classiques (et comment les éviter)",
    ],
  },
  {
    title: "Checklist sécurité avant de lancer votre application",
    description: "Les 15 vérifications OWASP à faire passer à toute application web avant sa mise en production.",
    readTime: "10 min",
    tag: "Sécurité",
    outline: [
      "Contrôle d'accès : le piège IDOR en 2 minutes",
      "Validation des entrées et requêtes paramétrées",
      "En-têtes de sécurité à régler avant le jour J",
      "Secrets, sauvegardes et procédure de restauration",
    ],
  },
  {
    title: "n8n, Make ou Zapier : comment choisir",
    description: "Comparatif honnête des trois plateformes selon votre volume, votre budget et vos besoins techniques.",
    readTime: "9 min",
    tag: "Automatisation",
    outline: [
      "Le vrai coût par exécution, calculé sur 12 mois",
      "Auto-hébergement n8n : pour qui, contre qui",
      "Limites no-code : les signaux qui doivent alerter",
      "Notre grille de décision en une page",
    ],
  },
  {
    title: "Prompt engineering pour équipes non techniques",
    description: "La structure en 4 blocs qui rend vos prompts fiables, et la méthode d'itération pour les améliorer.",
    readTime: "7 min",
    tag: "Formation",
    outline: [
      "La structure en 4 blocs : rôle, contexte, tâche, format",
      "Donner des exemples : quand, pourquoi, combien",
      "Itérer : mesurer la sortie, ajuster une variable à la fois",
      "Construire une bibliothèque de prompts d'équipe",
    ],
  },
  {
    title: "Claude Code en 20 minutes",
    description: "Premiers pas avec l'agent de code d'Anthropic : installation, règles de projet et premiers refactoring.",
    readTime: "20 min",
    tag: "Développement",
    outline: [
      "Installation et configuration en 5 minutes",
      "CLAUDE.md : les règles qui changent tout",
      "Trois refactoring guidés sur une vraie base de code",
      "Garder le contrôle : revue, tests, commits",
    ],
  },
];
