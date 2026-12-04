// ============================================================
// WEBGIVEVERSE — Contenu marketing centralisé
// ============================================================

export const OWNER = {
  name: "Clément Kouton",
  brand: "Webgiverse",
  initials: "CK",
  title: "Ingénieur Génie Logiciel (Master 2 GL à l'IFRI)",
  subtitle: "Développeur d'Automatisation IA & Assistants Virtuels",
  location: "Bénin (Abomey-Calavi / Lokossa) — Remote international & local",
  email: "contact@webgiverse.bj", // NOTE : à remplacer par l'adresse définitive
  whatsapp: "+229 01 97 45 12 88", // NOTE : à remplacer par le numéro définitif
  whatsappLink: "https://wa.me/2290197451288", // NOTE : à remplacer par le lien définitif
  github: "https://github.com/Clementkouton",
  linkedin: "https://www.linkedin.com/in/clementkouton", // NOTE : à vérifier
  availability: "2 créneaux disponibles ce mois-ci",
};

export const TECH_STACK = [
  "Next.js",
  "TypeScript",
  "React 19",
  "n8n",
  "Make",
  "Python",
  "PostgreSQL",
  "Prisma",
  "OpenAI",
  "Groq",
  "Figma",
  "Tailwind CSS",
];

export type ProjectCategory = "SaaS & Web" | "Automatisation & IA" | "Outils & Infrastructure";

export interface ProjectCase {
  slug: string;
  title: string;
  tagline: string;
  category: ProjectCategory;
  year: string;
  commits: string;
  featured: boolean;
  stack: string[];
  summary: string;
  problem: string;
  architecture: string[];
  features: { title: string; description: string }[];
  metrics: { value: string; label: string }[];
  repos: { name: string; url: string }[];
  liveLabel?: string;
  liveUrl?: string;
  accent: string; // couleur d'accent du mockup
  mockupTitle: string;
  mockupRows: { label: string; value: string; tone: "ok" | "warn" | "info" }[];
}

export const PROJECTS: ProjectCase[] = [
  {
    slug: "stagetrack",
    title: "StageTrack & StageTrack Admin",
    tagline: "Plateforme gratuite de gestion des stages académiques",
    category: "SaaS & Web",
    year: "2026",
    commits: "158 commits cumulés",
    featured: true,
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL (Neon)", "Tailwind CSS"],
    summary:
      "Deux applications jumelles qui digitalisent tout le cycle du stage académique : conventions, suivi en entreprise, évaluations et rapports — entièrement gratuit pour les écoles et les étudiants.",
    problem:
      "Les universités et écoles gèrent encore leurs stages avec des classeurs Excel, des e-mails dispersés et des conventions papier. Les conventions se perdent, les évaluations arrivent en retard, et l'entreprise d'accueil n'a aucune visibilité sur le déroulement du stage. Les coordonnateurs passent plus de temps à relancer qu'à encadrer.",
    architecture: [
      "Portail étudiant & école (StageTrack) : dépôt des demandes de stage, génération automatique des conventions en PDF signables, journal de bord hebdomadaire.",
      "Back-office administrateur (StageTrack Admin) : validation des conventions, assignment des tuteurs, suivi global des promotions et export des évaluations.",
      "API Next.js (App Router) avec authentification par rôles : étudiant, tuteur école, tuteur entreprise, coordonnateur.",
      "PostgreSQL serverless hébergé sur Neon avec Prisma ORM — connexions poolées adaptées aux pics de fin de semestre.",
      "Notifications e-mail automatiques à chaque étape (validation, début de stage, rappel d'évaluation).",
    ],
    features: [
      { title: "Conventions automatisées", description: "Génération de conventions pré-remplies en PDF, prêtes à signer, en moins d'une minute." },
      { title: "Suivi en temps réel", description: "Le tuteur entreprise valide les heures et observations ; l'école visualise tout instantanément." },
      { title: "Évaluations structurées", description: "Grilles d'évaluation numériques avec calcul automatique des moyennes par promotion." },
      { title: "Espace entreprise", description: "Onboarding simple des structures d'accueil, sans compte complexe à gérer." },
    ],
    metrics: [
      { value: "158", label: "commits cumulés" },
      { value: "2", label: "applications livrées" },
      { value: "4", label: "rôles utilisateurs" },
      { value: "100%", label: "gratuit pour les écoles" },
    ],
    repos: [
      { name: "Clementkouton/stagetrack", url: "https://github.com/Clementkouton/stagetrack" },
      { name: "Clementkouton/stagetrack-admin", url: "https://github.com/Clementkouton/stagetrack-admin" },
    ],
    accent: "#38bdf8",
    mockupTitle: "stagetrack — Tableau de bord coordonnateur",
    mockupRows: [
      { label: "Conventions à valider", value: "12 en attente", tone: "warn" },
      { label: "Stages en cours", value: "148 étudiants", tone: "info" },
      { label: "Évaluations reçues", value: "96 / 104", tone: "ok" },
    ],
  },
  {
    slug: "nexirole",
    title: "NexiRole",
    tagline: "Plateforme SaaS IA de recherche d'emploi intelligente",
    category: "Automatisation & IA",
    year: "2026",
    commits: "85 commits",
    featured: true,
    stack: ["Next.js", "React 19", "TypeScript", "APIs OpenAI / Groq", "Prisma", "PostgreSQL"],
    summary:
      "Une plateforme qui utilise l'IA pour matcher chaque profil avec les offres pertinentes, puis génère un CV PDF professionnel et une lettre de motivation adaptée à chaque candidature — en quelques secondes.",
    problem:
      "Candidater à 100 offres avec le même CV générique ne fonctionne pas : les recruteurs et les ATS filtrent les profils mal alignés. Rédiger un CV et une lettre personnalisés pour chaque offre demande des heures que la plupart des candidats n'ont pas, surtout en début de carrière.",
    architecture: [
      "Moteur de matching sémantique : les offres et le profil candidat sont convertis en embeddings, puis comparés par similarité cosinus avec pondération des compétences clés.",
      "Génération documentaire via LLM (Groq / Cerebras pour la latence, OpenAI en secours) : CV structuré, lettre de motivation contextualisée selon l'offre et l'entreprise.",
      "Rendu PDF côté serveur avec mise en page professionnelle, modèles sélectionnables et prévisualisation instantanée.",
      "Pipeline de scraping agrégé multi-sources d'offres, normalisé et dédoublonné avant indexation.",
      "File d'attente de génération avec crédits par utilisateur pour maîtriser les coûts d'API.",
    ],
    features: [
      { title: "Matching intelligent", description: "Score de correspondance par offre avec explication des écarts de compétences." },
      { title: "CV PDF générés par IA", description: "Plusieurs modèles professionnels, export haute qualité prêt à envoyer." },
      { title: "Lettres de motivation", description: "Une lettre unique par candidature, rédigée à partir de l'offre réelle." },
      { title: "Suivi de candidatures", description: "Kanban des candidatures envoyées, relances et entretiens planifiés." },
    ],
    metrics: [
      { value: "85", label: "commits" },
      { value: "< 30 s", label: "CV + lettre générés" },
      { value: "3", label: "modèles de CV" },
      { value: "92%", label: "précision du matching visé" },
    ],
    repos: [{ name: "Clementkouton/nexirole", url: "https://github.com/Clementkouton/nexirole" }],
    accent: "#f97316",
    mockupTitle: "nexirole — Correspondance d'offres",
    mockupRows: [
      { label: "Développeur Full-Stack — Cotonou", value: "Score 94 %", tone: "ok" },
      { label: "Ingénieur Produit — Remote", value: "Score 81 %", tone: "info" },
      { label: "Data Analyst — Abidjan", value: "Score 68 %", tone: "warn" },
    ],
  },
  {
    slug: "ovyxora",
    title: "Ovyxora",
    tagline: "SaaS tout-en-un : gestion, recrutement, finance & réservation",
    category: "SaaS & Web",
    year: "2026",
    commits: "28 commits",
    featured: true,
    stack: ["Next.js 16", "Neon PostgreSQL", "Prisma", "TypeScript", "Tailwind CSS"],
    summary:
      "Une suite modulaire qui réunit gestion d'équipe, recrutement, finances et réservation de ressources dans une seule plateforme — pensée pour les PME qui veulent arrêter de payer cinq abonnements non connectés.",
    problem:
      "Les PME jonglent entre un outil RH, un tableur de facturation, un agenda papier et des e-mails de recrutement. Les données sont dupliquées, incohérentes, et chaque règle métier (congés → paie, réservation → facture) demande un travail manuel source d'erreurs.",
    architecture: [
      "Architecture multi-tenant sur Next.js 16 : chaque entreprise possède ses données isolées au niveau des requêtes Prisma.",
      "PostgreSQL serverless Neon avec driver serverless — démarrage à froid quasi nul et coût proportionnel à l'usage.",
      "Modules activables par abonnement : Équipe & congés, Recrutement (pipeline candidats), Finance (devis, factures, relances), Réservation (salles, équipements).",
      "Règles métier transverses : une réservation validée génère la ligne de facture ; un recruté crée automatiquement sa fiche employé.",
      "Rapports consolidés et exports comptables (CSV / PDF).",
    ],
    features: [
      { title: "Multi-tenant propre", description: "Isolation stricte des données par entreprise, avec rôles internes granulaires." },
      { title: "Modules à la carte", description: "Activez uniquement les modules dont vous avez besoin — la facturation suit." },
      { title: "Finance automatisée", description: "Devis → facture → relance, avec statuts de paiement et reçu automatique." },
      { title: "Réservation partagée", description: "Calendrier d'équipe avec conflits détectés en temps réel." },
    ],
    metrics: [
      { value: "28", label: "commits" },
      { value: "4", label: "modules métiers" },
      { value: "0", label: "cold start (Neon)" },
      { value: "1", label: "seule plateforme" },
    ],
    repos: [{ name: "Clementkouton/ovyxora", url: "https://github.com/Clementkouton/ovyxora" }],
    accent: "#a78bfa",
    mockupTitle: "ovyxora — Console entreprise",
    mockupRows: [
      { label: "Factures du mois", value: "24 émises · 19 payées", tone: "ok" },
      { label: "Recrutement", value: "3 postes ouverts", tone: "info" },
      { label: "Salle de réunion A", value: "Réservée 14h–16h", tone: "warn" },
    ],
  },
  {
    slug: "faillelab",
    title: "FailleLab",
    tagline: "Apprentissage & audit de sécurité des applications web",
    category: "Outils & Infrastructure",
    year: "2026",
    commits: "53 commits",
    featured: true,
    stack: ["Next.js", "TypeScript", "Labs vulnérables isolés", "OWASP Top 10"],
    summary:
      "Une plateforme d'apprentissage pratique de la cybersécurité web : des applications volontairement vulnérables à exploiter dans un environnement contrôlé, avec progression scorée et rapports d'audit à la clé.",
    problem:
      "Apprendre la sécurité offensive sur de « vraies » cibles est illégal, et les théories seules ne suffisent pas. Les équipes veulent s'entraîner sur des cas réels — injection SQL, XSS, IDOR, failles d'authentification — sans risque, et les managers ont besoin de mesurer les progrès.",
    architecture: [
      "Laboratoires vulnérables par conception : une application cible isolée par défi, resettable à tout moment.",
      "Défis alignés sur l'OWASP Top 10, du niveau découverte au niveau avancé, avec indices progressifs.",
      "Moteur de scoring : validation automatique de l'exploitation, temps passé et tentatives pris en compte.",
      "Rapport d'audit individuel et par équipe exportable, listant les failles trouvées et les correctifs recommandés.",
      "Mode classe / entreprise : instructeur suit la progression de chaque apprenant en temps réel.",
    ],
    features: [
      { title: "Défis OWASP Top 10", description: "SQLi, XSS, IDOR, SSRF, mauvaises configs… chaque faille expliquée après résolution." },
      { title: "Environnement resettable", description: "Chaque lab se réinitialise en un clic — on peut se tromper sans conséquence." },
      { title: "Scoring & classements", description: "Progression mesurée, compétitions internes et badges de compétences." },
      { title: "Rapports d'audit", description: "Un document professionnel qui transforme chaque exercice en leçon de remédiation." },
    ],
    metrics: [
      { value: "53", label: "commits" },
      { value: "10+", label: "catégories de failles" },
      { value: "3", label: "niveaux de difficulté" },
      { value: "0", label: "risque (labs isolés)" },
    ],
    repos: [{ name: "Clementkouton/faillelab", url: "https://github.com/Clementkouton/faillelab" }],
    accent: "#f43f5e",
    mockupTitle: "faillelab — Défi en cours",
    mockupRows: [
      { label: "Lab 04 — IDOR", value: "Résolu en 11 min", tone: "ok" },
      { label: "Lab 07 — SQL Injection", value: "2 indices utilisés", tone: "warn" },
      { label: "Score d'équipe", value: "1 240 pts · Top 15 %", tone: "info" },
    ],
  },
  {
    slug: "webgiverse-tools",
    title: "Webgiverse Tools & Webgiverse Drop",
    tagline: "Suite d'outils de productivité 100 % navigateur",
    category: "Outils & Infrastructure",
    year: "2026",
    commits: "217 commits cumulés",
    featured: false,
    stack: ["TypeScript", "WebAssembly", "Web Workers", "PWA", "Vercel Edge"],
    summary:
      "Une suite d'outils web qui traite vos images et médias directement dans le navigateur — compression, conversion, redimensionnement — sans jamais envoyer vos fichiers à un serveur. Drop complète la suite avec un transfert de gros fichiers à liens temporaires.",
    problem:
      "Les outils en ligne de traitement d'images imposent d'envoyer des fichiers parfois confidentiels (documents, photos clients) à des serveurs inconnus, avec des limites de taille et des publicités. À l'inverse, partager un fichier volumineux reste pénible et peu maîtrisé.",
    architecture: [
      "Traitement intégralement client : aucune donnée ne quitte le navigateur (compression, conversion, redimensionnement, filigrane).",
      "WebAssembly (FFmpeg.wasm) et Web Workers pour des conversions vidéo/audio performantes sans bloquer l'interface.",
      "PWA installable avec mise en cache des outils — utilisable hors connexion une fois chargée.",
      "Webgiverse Drop : transfert de gros fichiers via liens temporaires chiffrés et expiration automatique, streaming par chunks.",
      "Déploiement Vercel Edge Network pour une latence minimale en Afrique de l'Ouest comme en Europe.",
    ],
    features: [
      { title: "Zéro upload", description: "Vos fichiers restent sur votre machine : confidentialité totale par conception." },
      { title: "Puissance WASM", description: "Conversions vidéo et audio lourdes exécutées localement, sans serveur." },
      { title: "Drop sécurisé", description: "Partage de fichiers volumineux via liens chiffrés à expiration automatique." },
      { title: "PWA installable", description: "Les outils s'installent comme des applications et fonctionnent hors ligne." },
    ],
    metrics: [
      { value: "217", label: "commits cumulés" },
      { value: "12+", label: "outils disponibles" },
      { value: "0", label: "donnée envoyée" },
      { value: "∞", label: "taille max (locale)" },
    ],
    repos: [
      { name: "Clementkouton/webgiverse-tools", url: "https://github.com/Clementkouton/webgiverse-tools" },
      { name: "Clementkouton/webgiverse-drop", url: "https://github.com/Clementkouton/webgiverse-drop" },
    ],
    accent: "#22d3ee",
    mockupTitle: "webgiverse-tools — Compression locale",
    mockupRows: [
      { label: "catalogue_2026.jpg", value: "4,2 Mo → 480 Ko", tone: "ok" },
      { label: "presentation.mp4", value: "Conversion en cours…", tone: "info" },
      { label: "Fichiers envoyés", value: "0 — traitement local", tone: "ok" },
    ],
  },
];

export const GITHUB_ACTIVITY = {
  title: "Activité Open-Source & Commits récents",
  highlight: "460+ commits sur Q4 2026",
  description:
    "La vélocité de développement en public : dépôts réels, commits réels, mesure de la cadence d'ingénierie d'octobre à décembre 2026.",
  months: [
    {
      label: "Décembre 2026",
      repos: [
        { name: "Clementkouton/stagetrack", commits: 84, lang: "TypeScript", langColor: "#3178c6" },
        { name: "Clementkouton/faillelab", commits: 53, lang: "TypeScript", langColor: "#3178c6" },
        { name: "Clementkouton/stagetrack-admin", commits: 50, lang: "TypeScript", langColor: "#3178c6" },
        { name: "Clementkouton/ovyxora", commits: 28, lang: "TypeScript", langColor: "#3178c6" },
      ],
    },
    {
      label: "Novembre 2026",
      repos: [
        { name: "Clementkouton/webgiverse-tools", commits: 122, lang: "TypeScript", langColor: "#3178c6" },
        { name: "Clementkouton/nexirole", commits: 85, lang: "TypeScript", langColor: "#3178c6" },
        { name: "Clementkouton/stagetrack", commits: 24, lang: "TypeScript", langColor: "#3178c6" },
        { name: "Clementkouton/webgiverse-drop", commits: 7, lang: "JavaScript", langColor: "#f1e05a" },
      ],
    },
    {
      label: "Octobre 2026",
      repos: [
        { name: "Clementkouton/webgiverse-tools", commits: 88, lang: "TypeScript", langColor: "#3178c6" },
      ],
    },
  ],
};

export const SERVICE_POLES = [
  {
    id: "automation",
    title: "Automatisation IA & Workflows",
    tagline: "Supprimez les tâches répétitives, gagnez des heures chaque semaine",
    description:
      "Cartographie de vos processus, puis construction de workflows robustes avec n8n ou Make : qualification de leads, relances, synchronisations CRM, génération de documents. Chaque automatisation est documentée, monitorée et alertée en cas d'échec.",
    deliverables: [
      "Audit des processus et plan d'automatisation",
      "Workflows n8n / Make sur mesure, documentés",
      "Connecteurs CRM, e-mail, WhatsApp, Google Sheets",
      "Monitoring avec alertes et journal d'exécutions",
    ],
    tools: ["n8n", "Make", "Python", "APIs OpenAI / Groq / Cerebras", "WhatsApp Business API"],
  },
  {
    id: "assistants",
    title: "Assistants Virtuels WhatsApp / Web / RAG",
    tagline: "Vos clients répondus 24/7, avec vos connaissances",
    description:
      "Assistants conversationnels branchés sur votre base de connaissances (FAQ, PDF, catalogue) : ils répondent avec vos informations, qualifient les demandes et transfèrent à un humain quand il le faut. Disponibles sur WhatsApp, votre site ou un widget web.",
    deliverables: [
      "Chatbot WhatsApp ou Web personnalisé",
      "Base de connaissances ingérée (FAQ, PDF, site web)",
      "Réponses RAG avec citations et escalade humaine",
      "Tableau de bord analytics (volumes, taux de résolution)",
    ],
    tools: ["RAG", "Botpress", "OpenAI / Groq", "Vector DB", "WhatsApp API"],
  },
  {
    id: "saas",
    title: "Développement SaaS Full-Stack",
    tagline: "De l'idée au SaaS en production, proprement",
    description:
      "Conception et développement d'applications web complètes : authentification par rôles, paiements, portail client, administration. Architecture pensée pour évoluer, code TypeScript strict, déploiement continu sur Vercel avec base PostgreSQL Neon.",
    deliverables: [
      "Application Next.js + PostgreSQL (Neon) complète",
      "Auth sécurisée (JWT HttpOnly) et rôles",
      "Intégration paiement Chariow / KKiaPay + webhooks",
      "Portail client & back-office d'administration",
    ],
    tools: ["Next.js 15/16", "React 19", "TypeScript", "Prisma", "Neon PostgreSQL", "Vercel"],
  },
  {
    id: "design",
    title: "Design UI/UX & Identité Visuelle",
    tagline: "Des interfaces qui convertissent, une image qui reste",
    description:
      "Design system complet dans Figma, maquettes haute fidélité et prototypes interactifs. Identité visuelle cohérente : logo, palette, typographies et composants réutilisables — directement implémentés en Tailwind CSS lors du développement.",
    deliverables: [
      "Design system Figma documenté (composants + tokens)",
      "Maquettes haute fidélité & prototypes cliquables",
      "Logo, palette et charte d'identité",
      "Spécifications prêtes pour l'implémentation Tailwind",
    ],
    tools: ["Figma", "Adobe Photoshop", "Adobe Illustrator", "Design Systems"],
  },
];

export type Currency = "FCFA" | "USD" | "EUR";

export interface Plan {
  id: string;
  type: "STARTER" | "AUTOMATION" | "SAAS_ON_DEMAND";
  name: string;
  tagline: string;
  prices: Record<Currency, string>;
  popular?: boolean;
  features: string[];
  onDemand?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "starter",
    type: "STARTER",
    name: "Pack Assistant IA Starter",
    tagline: "Pour répondre à vos clients 24/7 dès cette semaine",
    prices: { FCFA: "150 000 FCFA", USD: "$250", EUR: "230 €" },
    features: [
      "Chatbot WhatsApp ou Web personnalisé",
      "Base de connaissances (FAQ, PDF)",
      "Installation sur votre site & réseaux",
      "Formation de prise en main",
      "14 jours de support inclus",
    ],
  },
  {
    id: "automation",
    type: "AUTOMATION",
    name: "Pack Automatisation & Croissance",
    tagline: "Le moteur IA qui fait tourner votre acquisition",
    prices: { FCFA: "350 000 FCFA", USD: "$590", EUR: "540 €" },
    popular: true,
    features: [
      "Workflows n8n / Make sur mesure",
      "Connexion CRM / E-mail / WhatsApp",
      "Qualification automatique de leads",
      "Tableaux de bord & alertes intelligentes",
      "Accès au Dashboard Client (suivi temps réel)",
      "30 jours de support inclus",
    ],
  },
  {
    id: "saas",
    type: "SAAS_ON_DEMAND",
    name: "Architecture SaaS & IA Sur Mesure",
    tagline: "Votre produit complet, conçu comme un ingénieur",
    prices: { FCFA: "Sur devis — dès 750 000 FCFA", USD: "Sur devis — dès $1 250", EUR: "Sur devis — dès 1 150 €" },
    onDemand: true,
    features: [
      "Application web complète Next.js + PostgreSQL",
      "Agents IA autonomes & RAG avancé",
      "Intégration paiement (Chariow / KKiaPay)",
      "Déploiement Vercel + monitoring",
      "Maintenance prioritaire & SLA",
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: "Aïcha Mensah",
    role: "Directrice e-commerce · Bénin Retail Group",
    quote:
      "En trois semaines, notre bot WhatsApp qualifie plus de 1 200 leads par mois. Clément a livré exactement ce qui était promis, avec un tableau de bord que toute l'équipe utilise chaque matin.",
  },
  {
    name: "Marc Adjovi",
    role: "Fondateur · BoutinBJ",
    quote:
      "Les workflows construits par Webgiverse nous font gagner environ 12 heures par semaine. Le retour sur investissement a été atteint en deux mois. C'est simple : ça marche.",
  },
  {
    name: "Dr. Félix Houngbédji",
    role: "Responsable pédagogique · École partenaire",
    quote:
      "StageTrack a transformé notre gestion des stages : conventions, évaluations et suivi en temps réel. Et l'outil est gratuit pour notre établissement. Incroyable de sérieux.",
  },
  {
    name: "Sarah Bankolé",
    role: "RH Manager · Cotonou Tech Hub",
    quote:
      "L'assistant RAG répond à 87 % des questions de nos employés sans intervention humaine. Livré dans les délais, avec une documentation propre. Je recommande sans réserve.",
  },
];

export const FAQS = [
  {
    q: "Quels sont vos délais moyens de livraison ?",
    a: "Pack Assistant IA Starter : 5 à 10 jours ouvrés. Pack Automatisation & Croissance : 2 à 4 semaines. Architecture SaaS sur mesure : 6 à 12 semaines selon le périmètre, avec des livraisons visibles chaque semaine sur votre dashboard client.",
  },
  {
    q: "Comment sont fixés les tarifs ?",
    a: "Forfaits fixes pour les packs (aucun coût caché), et devis sur mesure pour les architectures SaaS — le devis est gratuit après un appel de 30 minutes. Les paiements se font en FCFA, USD ou EUR via Chariow ou KKiaPay.",
  },
  {
    q: "Que comprend la maintenance ?",
    a: "Corrections de bugs, mises à jour de sécurité, monitoring de vos workflows avec alertes, et ajustements mineurs. Le support prioritaire se fait par WhatsApp et via votre espace client, avec un historique complet.",
  },
  {
    q: "Puis-je intégrer mes outils existants (CRM, WhatsApp, Sheets…) ?",
    a: "Oui. n8n et Make se connectent à plus de 400 services : HubSpot, Google Sheets, WhatsApp Business API, Mailchimp, Notion, Stripe, etc. Si votre outil possède une API, nous la connectons.",
  },
  {
    q: "Qui est propriétaire du code et des données ?",
    a: "Vous, à 100 %. Le code est livré dans un dépôt GitHub à votre nom, et vos données restent dans votre infrastructure ou chez l'hébergeur de votre choix (Neon, Supabase…). Aucun enfermement propriétaire.",
  },
  {
    q: "Travaillez-vous en remote à l'international ?",
    a: "Oui. Basé au Bénin (UTC+1), je travaille en remote international et local, avec des créneaux flexibles pour couvrir l'Europe, l'Amérique du Nord et l'Afrique de l'Ouest.",
  },
];

export const SKILLS = [
  {
    category: "IA & Automatisation",
    icon: "robot",
    items: ["n8n", "Make", "Agents IA", "RAG", "Botpress", "APIs OpenAI / Groq / Cerebras"],
  },
  {
    category: "Génie Logiciel",
    icon: "code",
    items: ["Next.js 15/16", "React 19", "TypeScript", "Node.js", "Python", "PostgreSQL", "Prisma"],
  },
  {
    category: "Design & Produit",
    icon: "palette",
    items: ["Figma", "Adobe Photoshop", "Adobe Illustrator", "Design Systems"],
  },
];

export const ABOUT_TIMELINE = [
  {
    year: "INSTI Lokossa",
    title: "Formation d'ingénieur — les fondations",
    description:
      "Diplômé de l'INSTI de Lokossa (UNSTIM) : bases solides en développement logiciel, systèmes et réseaux. Premiers projets clients pendant les études.",
  },
  {
    year: "2024 — 2025",
    title: "Freelance & premières automatisations IA",
    description:
      "Conception de sites et d'outils pour des PME béninoises, puis spécialisation vers les workflows IA : n8n, Make, assistants WhatsApp. Naissance de la méthode « audit → architecture → déploiement ».",
  },
  {
    year: "2025",
    title: "Fondation de Webgiverse",
    description:
      "Création de la marque Webgiverse pour regrouper les activités : automatisation IA, assistants virtuels, SaaS sur mesure et design UI/UX. Premiers clients récurrents avec portail de suivi dédié.",
  },
  {
    year: "Aujourd'hui",
    title: "Master 2 Génie Logiciel à l'IFRI",
    description:
      "En parallèle des projets clients : Master 2 Génie Logiciel à l'IFRI (Institut de Formation et de Recherche en Informatique, UAC) — architecture logicielle, qualité, scalabilité. La rigueur académique au service des livrables.",
  },
];

export const VALUES = [
  {
    title: "Rigueur d'ingénierie",
    description:
      "TypeScript strict, tests, documentation et schémas de données propres. Un livrable doit pouvoir être repris par n'importe quel développeur sans dette cachée.",
  },
  {
    title: "Orientation ROI client",
    description:
      "Chaque automatisation est chiffrée : heures économisées, leads traités, erreurs évitées. Si le gain n'est pas mesurable, le projet ne démarre pas.",
  },
  {
    title: "Rapidité d'exécution",
    description:
      "Livraisons hebdomadaires visibles dans votre portail, communication directe WhatsApp, décisions rapides. La vitesse n'excuse jamais la qualité — elle la rend visible.",
  },
];
