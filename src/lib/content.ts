// ============================================================
// CLÉMENT LABS — Contenu marketing centralisé
// ============================================================

import type { SasPayPlanType } from "@/lib/payments-public";

export const OWNER = {
  name: "Clément Kouton",
  brand: "Clément Labs",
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
  "Groq",
  "Figma",
  "Tailwind CSS",
];

export type ProjectCategory = "SaaS & Web" | "Automatisation & IA" | "Outils & Infrastructure" | "Plateformes SaaS";

export interface ProjectCase {
  slug: string;
  title: string;
  tagline: string;
  category: ProjectCategory;
  year: string;
  status: string;
  featured: boolean;
  stack: string[];
  summary: string;
  problem: string;
  architecture: string[];
  features: { title: string; description: string }[];
  metrics: { value: string; label: string }[];
  /** URL de la plateforme en production — les visiteurs ne sont jamais
   *  redirigés vers un dépôt de code source GitHub. */
  liveUrl: string;
  /** Capture d'écran réelle de la plateforme (public/projects/*.jpg) —
   *  affichée sur les cartes projets et la page détail. */
  imageUrl?: string;
  /** Libellé personnalisé du bouton principal (défaut : « Visiter la plateforme »). */
  liveLabel?: string;
  /** Slugs des services liés (SERVICE_POLES) — navigation croisée projets ↔ services. */
  serviceSlugs?: string[];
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
    status: "En production",
    featured: true,
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL (Neon)", "Tailwind CSS"],
    summary:
      "Plateforme 100 % gratuite dédiée au cycle de vie complet des stages académiques et professionnels (projet de soutenance conçu à l'INSTI Lokossa / UNSTIM). Elle connecte étudiants, entreprises recruteuses (KKiaPay, Orabank, WaChap, DAI, MAERSK, TotalEnergies…) et universités (INSTI, IFRI, ENEAM, EPAC, UAC, UNSTIM, UP) autour d'un flux unique : offres vérifiées avec matching IA, conventions signées électroniquement, suivi hebdomadaire et évaluations structurées.",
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
      { title: "Catalogue d'offres vérifiées", description: "Matching IA entre le profil de l'étudiant et les offres des entreprises partenaires (KKiaPay, Orabank, WaChap, DAI, MAERSK, TotalEnergies…)." },
      { title: "Tracker Kanban des candidatures", description: "Suivi visuel de chaque candidature : envoyée, relancée, entretien, acceptée — rien ne se perd." },
      { title: "Générateur IA de CV & lettres", description: "CV professionnels et lettres de motivation adaptés à chaque offre, générés en quelques secondes." },
      { title: "Signature électronique en 1 clic", description: "Conventions pré-remplies en PDF signées électroniquement par les trois parties, sans impression ni va-et-vient." },
      { title: "Suivi hebdomadaire & évaluations", description: "Présences, missions de la semaine et bilans d'évaluation numériques avec calcul automatique des moyennes par promotion." },
    ],
    metrics: [
      { value: "148", label: "étudiants accompagnés" },
      { value: "2", label: "applications livrées" },
      { value: "4", label: "rôles utilisateurs" },
      { value: "100%", label: "gratuit pour les écoles" },
    ],
    liveUrl: "https://stagetrack-insti.vercel.app",
    imageUrl: "/projects/stagetrack.jpg",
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
    status: "En production",
    featured: true,
    stack: ["Next.js", "React 19", "TypeScript", "Groq AI (GPT-OSS)", "Prisma", "PostgreSQL"],
    summary:
      "Assistant carrière IA propulsé par Groq : il scanne en direct les offres des sources Remotive et Arbeitnow, calcule un score de compatibilité ATS détaillé sur 100 pour chaque offre, puis génère automatiquement des CV optimisés, des lettres de motivation personnalisées et des kits d'entretien — CV + lettre + préparation complets en 2 minutes.",
    problem:
      "Candidater à 100 offres avec le même CV générique ne fonctionne pas : les recruteurs et les ATS filtrent les profils mal alignés. Rédiger un CV et une lettre personnalisés pour chaque offre demande des heures que la plupart des candidats n'ont pas, surtout en début de carrière.",
    architecture: [
      "Moteur de matching sémantique : les offres et le profil candidat sont convertis en embeddings, puis comparés par similarité cosinus avec pondération des compétences clés.",
      "Génération documentaire via LLM Groq (GPT-OSS) — latence sub-seconde : CV structuré, lettre de motivation contextualisée selon l'offre et l'entreprise, kit d'entretien (questions probables, réponses modèles).",
      "Rendu PDF côté serveur avec mise en page professionnelle, modèles sélectionnables et prévisualisation instantanée.",
      "Scan en direct des offres via les APIs publiques Remotive et Arbeitnow — flux normalisés et dédoublonnés avant indexation.",
      "File d'attente de génération avec crédits par utilisateur pour maîtriser les coûts d'API.",
    ],
    features: [
      { title: "Score ATS détaillé sur 100", description: "Compatibilité calculée par offre (compétences, séniorité, mots-clés) avec explication des écarts et pistes de correction." },
      { title: "CV PDF générés par IA", description: "Plusieurs modèles professionnels, export haute qualité prêt à envoyer." },
      { title: "Lettres & kits d'entretien", description: "Une lettre unique par candidature rédigée depuis l'offre réelle, plus un kit d'entretien (questions probables et réponses modèles) généré en 2 minutes." },
      { title: "Suivi de candidatures", description: "Kanban des candidatures envoyées, relances et entretiens planifiés." },
    ],
    metrics: [
      { value: "100%", label: "documents générés par IA" },
      { value: "< 2 min", label: "CV + lettre + kit d'entretien" },
      { value: "3", label: "modèles de CV" },
      { value: "92%", label: "précision du matching visé" },
    ],
    liveUrl: "https://nexirole.vercel.app",
    imageUrl: "/projects/nexirole.jpg",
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
    status: "Développement actif",
    featured: true,
    stack: ["Next.js 16", "Neon PostgreSQL", "Prisma", "TypeScript", "Tailwind CSS"],
    summary:
      "Suite SaaS tout-en-un propulsée par l'IA qui unifie OVYXORA Business (recrutement Talent AI, facturation CashFlow AI, réservations BooklyPro, pilotage multi-équipes) et OVYXORA Connect (vitrine publique et portail candidats/clients sans friction) — une seule plateforme pour les PME qui veulent arrêter de payer cinq abonnements non connectés.",
    problem:
      "Les PME jonglent entre un outil RH, un tableur de facturation, un agenda papier et des e-mails de recrutement. Les données sont dupliquées, incohérentes, et chaque règle métier (congés → paie, réservation → facture) demande un travail manuel source d'erreurs.",
    architecture: [
      "Architecture multi-tenant sur Next.js 16 : chaque entreprise possède ses données isolées au niveau des requêtes Prisma.",
      "PostgreSQL serverless Neon avec driver serverless — démarrage à froid quasi nul et coût proportionnel à l'usage.",
      "Modules activables par abonnement sous la marque Business : Talent AI (pipeline de recrutement assisté), CashFlow AI (devis, factures, relances), BooklyPro (réservations de salles et équipements) et pilotage multi-équipes.",
      "Règles métier transverses : une réservation validée génère la ligne de facture ; un recruté crée automatiquement sa fiche employé.",
      "OVYXORA Connect : vitrine publique prête à l'emploi et portail candidats/clients sans friction — candidatures, factures et rendez-vous accessibles sans compte complexe.",
      "Rapports consolidés et exports comptables (CSV / PDF).",
    ],
    features: [
      { title: "Multi-tenant propre", description: "Isolation stricte des données par entreprise, avec rôles internes granulaires." },
      { title: "Modules Business à la carte", description: "Talent AI, CashFlow AI, BooklyPro, pilotage multi-équipes : activez uniquement ce dont vous avez besoin — la facturation suit." },
      { title: "Connect — vitrine & portail", description: "Vitrine publique et portail candidats/clients sans friction, reliés en direct aux modules Business." },
      { title: "Finance automatisée", description: "Devis → facture → relance, avec statuts de paiement et reçu automatique." },
      { title: "Réservation partagée", description: "Calendrier d'équipe avec conflits détectés en temps réel." },
    ],
    metrics: [
      { value: "4", label: "modules métiers" },
      { value: "1", label: "seule plateforme" },
      { value: "0", label: "double saisie" },
      { value: "0", label: "cold start (Neon)" },
    ],
    liveUrl: "https://ovyxora.vercel.app",
    imageUrl: "/projects/ovyxora.jpg",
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
    status: "Bêta ouverte",
    featured: true,
    stack: ["Next.js", "TypeScript", "Labs vulnérables isolés", "OWASP Top 10"],
    summary:
      "Plateforme éducative francophone de cybersécurité web et SecOps avec tuteur IA Groq en temps réel : attaquez des laboratoires réalistes (injections SQL, XSS, CSRF, failles d'authentification), inspectez les requêtes construites côté serveur, et apprenez à blinder le code en Node.js, PHP/Laravel, Python et Java — progression scorée et rapports d'audit à la clé.",
    problem:
      "Apprendre la sécurité offensive sur de « vraies » cibles est illégal, et les théories seules ne suffisent pas. Les équipes veulent s'entraîner sur des cas réels — injection SQL, XSS, IDOR, failles d'authentification — sans risque, et les managers ont besoin de mesurer les progrès.",
    architecture: [
      "Laboratoires vulnérables par conception : une application cible isolée par défi, resettable à tout moment.",
      "Défis alignés sur l'OWASP Top 10 (SQLi, XSS, CSRF, failles d'authentification…), du niveau découverte au niveau avancé, avec indices progressifs et tuteur IA Groq qui accompagne chaque tentative en temps réel.",
      "Moteur de scoring : validation automatique de l'exploitation, temps passé et tentatives pris en compte.",
      "Rapport d'audit individuel et par équipe exportable, listant les failles trouvées et les correctifs recommandés.",
      "Inspecteur de requêtes : chaque charge utile est montrée telle que le serveur la construit — l'apprenant voit précisément où et comment la faille s'exploite.",
      "Correctifs multi-langages : chaque défi se conclut par le code durci dans l'écosystème de l'apprenant — Node.js, PHP/Laravel, Python ou Java.",
      "Mode classe / entreprise : l'instructeur suit la progression de chaque apprenant en temps réel.",
    ],
    features: [
      { title: "Défis OWASP Top 10", description: "SQLi, XSS, IDOR, SSRF, mauvaises configs… chaque faille expliquée après résolution." },
      { title: "Environnement resettable", description: "Chaque lab se réinitialise en un clic — on peut se tromper sans conséquence." },
      { title: "Scoring & classements", description: "Progression mesurée, compétitions internes et badges de compétences." },
      { title: "Rapports d'audit", description: "Un document professionnel qui transforme chaque exercice en leçon de remédiation." },
    ],
    metrics: [
      { value: "10+", label: "catégories de failles" },
      { value: "3", label: "niveaux de difficulté" },
      { value: "24/7", label: "labs accessibles" },
      { value: "0", label: "risque (labs isolés)" },
    ],
    liveUrl: "https://faillelab.vercel.app",
    imageUrl: "/projects/faillelab.jpg",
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
    title: "Webgiverse Tools",
    tagline: "L'annuaire francophone de référence des outils et agents IA",
    category: "Plateformes SaaS",
    year: "2026",
    status: "En production",
    featured: false,
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Neon", "Prisma", "Groq AI", "Chariow"],
    summary:
      "L'annuaire francophone de référence des outils et agents IA : 966+ outils vérifiés et 908+ agents IA classés dans 14 catégories, 3 072+ prompts prêts à l'emploi, 220+ skills IA documentées en français, tutoriels vidéo et assistant IA intégré.",
    problem:
      "Trouver le bon outil IA parmi des milliers de lancements est un parcours sans balise : les annuaires sont en anglais, jamais vérifiés, rarement mis à jour. Les francophones perdent des heures à tester des outils qui ne répondent pas à leur besoin — et les prompts efficaces restent éparpillés dans des fils Discord, des tweets et des documents perdus.",
    architecture: [
      "Catalogue structuré en 14 catégories : 966+ outils vérifiés et 908+ agents IA, chaque fiche illustrée et maintenue à jour, avec comparateur côte à côte et filtres gratuits / open-source.",
      "Bibliothèques de prompts IA copiables (3 072+) et de skills d'agents documentés en français (220+), prêts à injecter dans ChatGPT, Claude, n8n ou vos propres agents.",
      "Espace membre & équipe : favoris, listes partagées, gestion des clés API et assistant intelligent intégré au catalogue.",
      "Moteur IA propulsé par Groq AI (GPT-OSS) : recommandations d'outils personnalisées et réponses en moins d'une seconde, illimitées pour les membres.",
      "Abonnements premium gérés via Chariow : accès aux bibliothèques complètes, aux tutoriels vidéo et à la veille hebdomadaire.",
      "PostgreSQL serverless Neon avec Prisma ORM : catalogue, comptes et historiques isolés, coût proportionnel à l'usage.",
    ],
    features: [
      { title: "Annuaire vérifié & comparateur", description: "966+ outils et 908+ agents IA classés en 14 catégories, avec fiches vérifiées, comparateur et filtres gratuits / open-source." },
      { title: "Bibliothèque de 3 072+ prompts", description: "Des prompts prêts à l'emploi, copiables en un clic, documentés en français et testés sur des cas réels." },
      { title: "220+ skills IA & tutoriels vidéo", description: "Des compétences d'agents documentées pas à pas, prêtes à déployer dans vos workflows." },
      { title: "Assistant intelligent intégré", description: "Un assistant IA (Groq) qui recommande le bon outil ou le bon prompt selon votre besoin — illimité pour les membres." },
      { title: "Espace membre & équipe", description: "Favoris, listes partagées, gestion des clés API et abonnements gérés via Chariow." },
    ],
    metrics: [
      { value: "966+", label: "outils référencés" },
      { value: "908+", label: "agents IA" },
      { value: "3 072+", label: "prompts prêts à l'emploi" },
      { value: "220+", label: "skills IA documentés" },
    ],
    liveUrl: "https://webgiverse-tools.vercel.app/",
    serviceSlugs: ["developpement-web-saas", "assistants-virtuels-ia"],
    imageUrl: "/projects/webgiverse-tools.jpg",
    accent: "#22d3ee",
    mockupTitle: "webgiverse-tools — Catalogue & bibliothèques",
    mockupRows: [
      { label: "Recherche « montage vidéo IA »", value: "37 outils · filtre gratuit", tone: "ok" },
      { label: "Prompt — Landing SaaS (copywriting)", value: "Copié · v2.3", tone: "ok" },
      { label: "Assistant : « quel CRM pour agence ? »", value: "Réponse en 0,7 s", tone: "info" },
    ],
  },
  {
    slug: "webgiverse-drop",
    title: "Webgiverse Drop",
    tagline: "Extracteur média 4K & suite d'édition d'images par lots, dans le navigateur",
    category: "Plateformes SaaS",
    year: "2026",
    status: "En production",
    featured: false,
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Neon", "Prisma", "yt-dlp", "ffmpeg", "HTML5 Canvas", "Chariow"],
    summary:
      "SaaS combinant un extracteur multimédia multi-réseaux (YouTube, TikTok, Instagram, Facebook, X, Pinterest, Reddit — jusqu'en 4K sans filigrane et audio MP3 320 kbps via yt-dlp + ffmpeg natifs) et une suite de 13 outils d'édition d'images par lots : compression, redimensionnement, upscaler x2/x4, éditeur Canvas, générateur de mèmes, HTML vers Image, recadrage, rotation, filigrane, conversions, suppression d'arrière-plan et floutage — avec historique persisté en Neon PostgreSQL.",
    problem:
      "Les convertisseurs grand public plafonnent à 720p, apposent leur filigrane et saturent aux heures de pointe. Les créateurs jonglent ensuite avec trois sites pour compresser, redimensionner ou détourer leurs visuels — chacun avec des uploads lents, des limites artificielles et des fichiers qui finissent sur des serveurs inconnus.",
    architecture: [
      "Extracteur multi-réseaux : YouTube, TikTok, Instagram, Facebook, X, Pinterest et Reddit — vidéo MP4 4K / 1080p sans filigrane et audio MP3 320 kbps / M4A.",
      "Pipeline d'extraction yt-dlp + ffmpeg : files d'attente asynchrones, formats propres et délais prévisibles même sous forte charge.",
      "Suite Image de 13 outils par lots directement dans le navigateur (HTML5 Canvas) : compression, redimensionnement, upscaler IA x2/x4, éditeur Canvas, générateur de mèmes, HTML vers Image, recadrage, rotation, filigrane, conversions multi-formats, suppression d'arrière-plan et floutage.",
      "Historique complet persisté en base Neon / PostgreSQL : chaque traitement est retrouvable et relançable en un clic.",
      "Licences et webhooks gérés via Chariow : activation instantanée des accès premium et suivi des paiements.",
    ],
    features: [
      { title: "Extracteur 4K sans filigrane", description: "7 réseaux sociaux supportés — MP4 4K / 1080p et MP3 320 kbps / M4A, sans marque posée sur vos fichiers." },
      { title: "Suite Image — 13 outils par lots", description: "Compression, redimensionnement, upscaler x2/x4, éditeur Canvas, générateur de mèmes, HTML vers Image, recadrage, rotation, filigrane, conversions, suppression d'arrière-plan, floutage." },
      { title: "Traitement navigateur instantané", description: "HTML5 Canvas : vos images sont traitées sur votre machine, sans upload ni file d'attente." },
      { title: "Historique & licences gérés", description: "Historique complet en base Neon/PostgreSQL, licences et webhooks via Chariow." },
    ],
    metrics: [
      { value: "4K", label: "extraction vidéo sans filigrane" },
      { value: "7", label: "réseaux sociaux supportés" },
      { value: "13", label: "outils d'édition d'images par lots" },
      { value: "MP3 320", label: "audio haute qualité" },
    ],
    liveUrl: "https://webgiverse-drop.vercel.app",
    serviceSlugs: ["developpement-web-saas", "automatisation-ia"],
    imageUrl: "/projects/webgiverse-drop.jpg",
    accent: "#2dd4bf",
    mockupTitle: "webgiverse-drop — Traitement média & images",
    mockupRows: [
      { label: "interview_concert.mp4", value: "2160p (4K) → MP4 prêt", tone: "ok" },
      { label: "podcast_ep12", value: "MP3 320 kbps extrait", tone: "ok" },
      { label: "48 photos — compression par lots", value: "142 Mo → 9 Mo", tone: "info" },
    ],
  },
];

export interface ServicePrice {
  /** fixed = paiement en ligne SasPay · deposit = acompte SasPay · devis = sur rendez-vous. */
  kind: "fixed" | "deposit" | "devis";
  /** Plan SasPay à facturer (kind "fixed" / "deposit" uniquement). */
  planKey?: SasPayPlanType;
  /** Libellé affiché (ex. « 350 000 FCFA », « dès 750 000 FCFA », « Sur devis »). */
  amountLabel: string;
  note: string;
}

export interface ServicePole {
  /** Slug de la page détail /services/[slug]. */
  id: string;
  title: string;
  /** Promesse business. */
  tagline: string;
  description: string;
  /** Délai moyen de livraison. */
  deliveryTime: string;
  price: ServicePrice;
  deliverables: string[];
  /** Étapes de mise en œuvre (timeline numérotée). */
  steps: { title: string; description: string }[];
  /** Exemples de sous-services & cas d'usage (grille interactive) avec
   *  tarif indicatif et durée, quand ils sont connus. */
  examples: { title: string; description: string; price?: string; duration?: string }[];
  /** Architecture technique détaillée & livrables d'ingénierie (section dédiée). */
  architecture?: string[];
  /** Cas d'usage sectoriels — Afrique & International. */
  sectorUseCases?: { sector: string; africa: string; international: string }[];
  /** Garanties Clément Labs (bandeau de confiance). */
  guarantees?: string[];
  /** FAQ dédiée au service (page /services/[slug]). */
  faq: { q: string; a: string }[];
  /** Plateformes en production liées — slugs de PROJECTS (jamais de dépôt GitHub). */
  platformSlugs: string[];
  tools: string[];
}

export const SERVICE_POLES: ServicePole[] = [
  {
    id: "developpement-web-saas",
    title: "Développement Web & Architecture SaaS",
    tagline: "De l'idée au SaaS en production, proprement",
    description:
      "Conception et développement d'applications web complètes : authentification par rôles, paiements, portail client, administration — et une interface qui convertit, portée par un design system complet. Architecture pensée pour évoluer, code TypeScript strict, déploiement continu sur Vercel avec base PostgreSQL Neon.",
    deliveryTime: "6 à 12 semaines selon le périmètre — MVP dès 3 semaines",
    price: {
      kind: "deposit",
      planKey: "SAAS_ON_DEMAND",
      amountLabel: "dès 750 000 FCFA",
      note: "Acompte de démarrage SasPay — solde jalonné par livraisons validées",
    },
    deliverables: [
      "Application Next.js + PostgreSQL (Neon) complète",
      "Maquettes Figma & design system implémenté en Tailwind",
      "Auth sécurisée (JWT HttpOnly) et rôles",
      "Intégration paiement SasPay / Mobile Money / Carte + webhooks",
      "Portail client & back-office d'administration",
    ],
    steps: [
      {
        title: "Cadrage & spécifications",
        description:
          "Appel de 30 minutes, périmètre figé, schéma de données et parcours utilisateurs validés ensemble avant la première ligne de code.",
      },
      {
        title: "Architecture & maquettes",
        description:
          "Modèle Prisma, structure API et design system Figma : vous validez l'expérience avant l'implémentation.",
      },
      {
        title: "Développement itératif",
        description:
          "Livraisons hebdomadaires visibles sur votre dashboard client, démos chaque semaine, code TypeScript strict.",
      },
      {
        title: "Mise en production & transfert",
        description:
          "Déploiement Vercel + Neon, monitoring, formation et code livré dans un dépôt GitHub à votre nom.",
      },
    ],
    examples: [
      {
        title: "Plateformes SaaS multi-tenant avec gestion d'abonnements",
        price: "dès 1 500 000 FCFA",
        duration: "8 à 12 semaines",
        description:
          "Espaces isolés par entreprise, plans, crédits et renouvellements — l'architecture d'Ovyxora et de Webgiverse Tools, en production.",
      },
      {
        title: "Portails clients & dashboards analytiques sur mesure",
        price: "dès 900 000 FCFA",
        duration: "5 à 8 semaines",
        description:
          "KPIs métier, rapports consolidés et exports comptables reliés à vos données réelles — le modèle de StageTrack.",
      },
      {
        title: "Applications web métier full-stack (Next.js + Neon PostgreSQL)",
        price: "dès 750 000 FCFA",
        duration: "4 à 8 semaines",
        description:
          "Authentification par rôles, API App Router typée, données serverless : une base saine qui grandit avec votre activité.",
      },
      {
        title: "Intégration complète de paiements Mobile Money & Cartes",
        price: "350 000 FCFA",
        duration: "1 à 2 semaines",
        description:
          "SasPay (MTN, Moov, Celtiis), carte bancaire et crypto — webhooks signés, idempotence et facturation automatique.",
      },
      {
        title: "Refonte UI/UX haute conversion",
        price: "dès 500 000 FCFA",
        duration: "2 à 4 semaines",
        description:
          "Audit de l'existant, design system complet et implémentation Tailwind : plus de conversions, moins de friction.",
      },
    ],
    platformSlugs: ["webgiverse-tools", "webgiverse-drop", "stagetrack", "ovyxora"],
    /** Architecture technique détaillée & livrables d'ingénierie. */
    architecture: [
      "Base de code TypeScript strict (aucun any), Next.js App Router, Server Components et Server Actions typées.",
      "Schéma PostgreSQL / Prisma versionné (migrations), contraintes uniques et index sur les colonnes filtrées.",
      "RBAC serveur à 3 niveaux : middleware Edge, vérification en base par page, journaux d'audit systématiques.",
      "Déploiement continu Vercel + Neon : previews par branche, build vérifié (tsc --noEmit) avant chaque livraison.",
      "Livrables : code source complet transféré, README de déploiement, seed de démonstration, sessions de transfert enregistrées.",
    ],
    /** Cas d'usage sectoriels — Afrique & International. */
    sectorUseCases: [
      { sector: "Éducation", africa: "Portails de résultats et suivi des étudiants pour universités : conventions de stage, bulletins, évaluations.", international: "LMS et espaces apprenants multi-tenant pour organismes de formation en ligne." },
      { sector: "Finance & Mobile Money", africa: "Intégrations MTN / Moov / Celtiis, réconciliation des transactions et tableaux de bord de collecte.", international: "Checkout multi-devises et abonnements récurrents avec webhooks idempotents." },
      { sector: "Commerce & Distribution", africa: "Catalogues produits en français avec paiement à la livraison et réservations WhatsApp.", international: "Plateformes D2C avec facturation automatique et portail revendeurs." },
      { sector: "Services professionnels", africa: "CRM légers, suivi de missions et facturation pour cabinets (juridique, comptable, immobilier).", international: "SaaS B2B verticaux avec onboarding self-service et rapports d'usage." },
    ],
    /** Garanties Clément Labs. */
    guarantees: [
      "Le code source est 100 % à vous — dépôt privé transféré, aucune dépendance propriétaire.",
      "Build et TypeScript vérifiés avant chaque livraison : zéro TODO, zéro erreur de compilation.",
      "30 jours de corrections inclus après la mise en production.",
      "Migration et sauvegarde de la base documentées dès le jour 1.",
    ],
    tools: ["Next.js 15/16", "React 19", "TypeScript", "Prisma", "Neon PostgreSQL", "SasPay"],
    faq: [
      {
        q: "Combien de temps pour mettre mon SaaS en ligne ?",
        a: "Un MVP fonctionnel peut être en production dès 3 semaines ; une plateforme complète prend 6 à 12 semaines selon le périmètre. Vous suivez chaque livraison hebdomadaire dans votre espace client — aucune surprise en fin de projet.",
      },
      {
        q: "Qui est propriétaire du code et de la base de données ?",
        a: "Vous, à 100 %. Le code est livré dans un dépôt à votre nom, la base reste sur votre compte Neon et le déploiement sur votre compte Vercel. Aucun enfermement propriétaire.",
      },
      {
        q: "Puis-je faire évoluer la plateforme après la livraison ?",
        a: "Oui. Le code est TypeScript strict, documenté et structuré (Prisma, App Router) : n'importe quel développeur peut le reprendre. Une maintenance mensuelle avec SLA est proposée en option.",
      },
      {
        q: "Comment vos clients paieront-ils sur ma plateforme ?",
        a: "Intégration SasPay complète : Mobile Money (MTN, Moov, Celtiis), carte bancaire et crypto, avec webhooks signés, idempotence et facturation automatique — exactement le socle utilisé par cette vitrine.",
      },
    ],
  },
  {
    id: "automatisation-ia",
    title: "Automatisation IA & Workflows Métiers",
    tagline: "Supprimez les tâches répétitives, gagnez des heures chaque semaine",
    description:
      "Cartographie de vos processus, puis construction de workflows robustes avec n8n ou Make : qualification de leads, relances, synchronisations CRM, génération de documents. Chaque automatisation est documentée, monitorée et alertée en cas d'échec.",
    deliveryTime: "2 à 4 semaines par scénario",
    price: {
      kind: "fixed",
      planKey: "AUTOMATION",
      amountLabel: "350 000 FCFA",
      note: "Paiement unique via SasPay (Mobile Money, carte, crypto) — aucun coût caché",
    },
    deliverables: [
      "Audit des processus et plan d'automatisation",
      "Workflows n8n / Make sur mesure, documentés",
      "Connecteurs CRM, e-mail, WhatsApp, Google Sheets",
      "Monitoring avec alertes et journal d'exécutions",
    ],
    steps: [
      {
        title: "Cartographie des processus",
        description:
          "Nous listons vos tâches répétitives et chiffrons le temps gagnable : le gain doit être mesurable avant de démarrer.",
      },
      {
        title: "Prototype en 1 semaine",
        description:
          "Le premier workflow tourne sur un cas réel dès la première semaine — vous voyez la valeur, pas une promesse.",
      },
      {
        title: "Connexions & tests",
        description:
          "CRM, WhatsApp, e-mail, Sheets : chaque connecteur est testé avec vos données et vos cas limites.",
      },
      {
        title: "Monitoring & documentation",
        description:
          "Alertes en cas d'échec, journal d'exécutions et documentation complète pour reprendre le workflow à tout moment.",
      },
    ],
    examples: [
      {
        title: "Qualification automatique de prospects",
        price: "dès 350 000 FCFA",
        duration: "2 à 3 semaines",
        description:
          "CRM, formulaires et WhatsApp : chaque lead est scoré, enrichi et routé vers la bonne équipe sans saisie manuelle.",
      },
      {
        title: "Génération et envoi automatisé de devis / factures PDF",
        price: "dès 400 000 FCFA",
        duration: "2 à 4 semaines",
        description:
          "Une demande validée produit le devis PDF, la facture et la relance de paiement — zéro oubli, zéro copier-coller.",
      },
      {
        title: "Pipelines de traitement de médias et documents par lots",
        price: "dès 450 000 FCFA",
        duration: "3 à 4 semaines",
        description:
          "Images, PDF et pièces jointes traités en masse : compression, extraction de données et classement automatiques.",
      },
      {
        title: "Synchronisation multi-applications",
        price: "dès 350 000 FCFA",
        duration: "2 à 3 semaines",
        description:
          "n8n, Make, APIs REST et webhooks : vos outils arrêtent d'être des îlots — une seule source de vérité.",
      },
      {
        title: "Veille concurrentielle et reporting automatisé",
        price: "dès 300 000 FCFA",
        duration: "1 à 2 semaines",
        description:
          "Prix, offres et actualités de vos concurrents collectés et synthétisés chaque matin dans votre boîte mail.",
      },
    ],
    platformSlugs: ["webgiverse-drop", "nexirole"],
    /** Architecture technique détaillée & livrables d'ingénierie. */
    architecture: [
      "Scénarios n8n / Make versionnés (JSON exportable) : reprise après panne et tentatives automatiques.",
      "Connecteurs HTTPS / webhooks signés vers vos outils : CRM, WhatsApp Business, Sheets, e-mail.",
      "Étapes IA Groq intégrées (qualification, résumé, rédaction) avec garde-fous anti-dérive et bornes de coût.",
      "Journal d'exécution persisté : chaque run est horodaté, retrouvable et rejouable en un clic.",
      "Livrables : scénarios sources, documentation d'exploitation en français, guide de supervision et alertes.",
    ],
    /** Cas d'usage sectoriels — Afrique & International. */
    sectorUseCases: [
      { sector: "E-commerce & PME", africa: "Commandes WhatsApp entrantes normalisées en CRM, avec facture PDF automatique.", international: "Synchronisation catalogue / commandes entre boutique en ligne et ERP comptable." },
      { sector: "Agences & Freelances", africa: "Rapports clients hebdomadaires automatiques (Sheets → e-mail / WhatsApp).", international: "Pipeline de leads multi-canaux avec scoring et routage vers l'équipe commerciale." },
      { sector: "Médias & Créateurs", africa: "Extraction et publication de contenus vidéo / audio multi-réseaux sans manipulation manuelle.", international: "Traitement par lots d'images et de clips pour les réseaux sociaux (compression, filigrane)." },
      { sector: "Services financiers", africa: "Relances de paiement Mobile Money et réconciliation automatique des factures.", international: "Veille concurrentielle quotidienne consolidée avec alertes de marché." },
    ],
    /** Garanties Clément Labs. */
    guarantees: [
      "Chaque scénario est livré testé avec vos données réelles, pas seulement en théorie.",
      "Documentation d'exploitation en français : reprise, supervision et évolutions sans dépendre de nous.",
      "Alertes de panne par e-mail ou WhatsApp dès la première exécution en échec.",
      "Coûts d'API plafonnés par des bornes configurables — aucune facture surprise.",
    ],
    tools: ["n8n", "Make", "Python", "API Groq (GPT-OSS)", "WhatsApp Business API"],
    faq: [
      {
        q: "Quels outils pouvez-vous connecter ?",
        a: "n8n et Make couvrent plus de 400 services : HubSpot, WhatsApp Business API, Google Sheets, Notion, Mailchimp, etc. Si votre outil possède une API REST ou des webhooks, nous la branchons.",
      },
      {
        q: "Que se passe-t-il si une automatisation échoue ?",
        a: "Chaque workflow est monitoré : alertes immédiates, journal d'exécutions et reprise automatique en file d'attente. Les cas limites sont testés avec vos données réelles avant la mise en production.",
      },
      {
        q: "En combien de temps voit-on un retour sur investissement ?",
        a: "Le premier workflow tourne sur un cas réel dès la première semaine. Le temps gagné est chiffré dès la cartographie : si le gain n'est pas mesurable, le projet ne démarre pas.",
      },
      {
        q: "Où transitent mes données ?",
        a: "Dans vos propres comptes n8n / Make et vos infrastructures (CRM, base Neon). Aucune donnée client n'est stockée en dehors de vos outils, et les clés API restent à votre nom.",
      },
    ],
  },
  {
    id: "assistants-virtuels-ia",
    title: "Assistants Virtuels & Chatbots IA",
    tagline: "Vos clients répondus 24/7, avec vos connaissances",
    description:
      "Assistants conversationnels branchés sur votre base de connaissances (FAQ, PDF, catalogue) : ils répondent avec vos informations, qualifient les demandes et transfèrent à un humain quand il le faut. Disponibles sur WhatsApp, votre site ou un widget web.",
    deliveryTime: "5 à 10 jours ouvrés",
    price: {
      kind: "fixed",
      planKey: "STARTER",
      amountLabel: "150 000 FCFA",
      note: "Paiement unique via SasPay (Mobile Money, carte, crypto) — installation et formation incluses",
    },
    deliverables: [
      "Chatbot WhatsApp ou Web personnalisé",
      "Base de connaissances ingérée (FAQ, PDF, site web)",
      "Réponses RAG avec citations et escalade humaine",
      "Tableau de bord analytics (volumes, taux de résolution)",
    ],
    steps: [
      {
        title: "Collecte des connaissances",
        description:
          "FAQ, PDF, catalogue, site web : votre base documentaire est ingérée et structurée pour le RAG.",
      },
      {
        title: "Prototype du bot",
        description:
          "Vos vraies questions de clients sont testées : l'assistant répond avec vos informations, pas des inventions.",
      },
      {
        title: "Intégration des canaux",
        description:
          "WhatsApp Business ou widget web : ton, messages d'accueil et règles d'escalade vers un humain.",
      },
      {
        title: "Mise en ligne & analytics",
        description:
          "Volumes, taux de résolution et questions sans réponse — le tableau de bord pilote l'amélioration continue.",
      },
    ],
    examples: [
      {
        title: "Assistant service client WhatsApp Business 24h/24",
        price: "dès 250 000 FCFA",
        duration: "7 à 10 jours ouvrés",
        description:
          "Réponses instantanées à vos clients, qualification des demandes et transfert humain quand il le faut.",
      },
      {
        title: "Chatbot intelligent connecté à votre base documentaire",
        price: "dès 200 000 FCFA",
        duration: "5 à 8 jours ouvrés",
        description:
          "RAG sur vos PDF, FAQ et catalogue produits : il répond avec vos informations, cite ses sources et avoue quand il ne sait pas.",
      },
      {
        title: "Assistant de prise de rendez-vous et support commercial",
        price: "dès 150 000 FCFA",
        duration: "5 à 7 jours ouvrés",
        description:
          "Créneaux proposés, rendez-vous confirmés et fiches prospects complétées automatiquement dans votre CRM.",
      },
      {
        title: "Copilote IA métier propulsé par Groq",
        price: "dès 350 000 FCFA",
        duration: "2 à 3 semaines",
        description:
          "GPT-OSS / Qwen : un copilote branché sur vos données internes, avec des réponses en moins d'une seconde.",
      },
    ],
    platformSlugs: ["webgiverse-tools", "nexirole", "stagetrack"],
    /** Architecture technique détaillée & livrables d'ingénierie. */
    architecture: [
      "Pipeline RAG : ingestion de vos documents (PDF, FAQ, catalogue), découpage, embeddings et recherche vectorielle.",
      "Moteur Groq (GPT-OSS) : réponses en moins d'une seconde, strictement limitées à vos connaissances (refus d'inventer).",
      "Canaux intégrés : widget web, WhatsApp Business API, e-mail — un seul cerveau, plusieurs entrées.",
      "Garde-fous : historique borné, protection anti-abus, escalade humaine sur les questions sensibles.",
      "Livrables : assistant configuré, base de connaissances versionnée, tableau de bord des conversations.",
    ],
    /** Cas d'usage sectoriels — Afrique & International. */
    sectorUseCases: [
      { sector: "Retail & Services", africa: "Assistant WhatsApp qui répond prix, stock et délais en français, 24h/24.", international: "Chatbot e-commerce multilingue avec recommandations produits." },
      { sector: "Santé & Éducation", africa: "Pré-orientation des patients et réponses administratives pour écoles et cliniques.", international: "Tuteurs IA et FAQ intelligents branchés sur vos supports de cours." },
      { sector: "Immobilier", africa: "Qualification des visiteurs de vitrine (budget, quartier) et prise de rendez-vous de visites.", international: "Portails de réservation avec assistants de planification." },
      { sector: "Support B2B", africa: "Copilote interne branché sur vos procédures et l'historique des tickets.", international: "Assistants SaaS in-app qui réduisent les tickets de niveau 1." },
    ],
    /** Garanties Clément Labs. */
    guarantees: [
      "L'assistant ne répond que sur VOS documents — aucune invention, escalade humaine sinon.",
      "Prototype en 5 jours ouvrés : vous validez la qualité avant l'intégration complète.",
      "Confidentialité : vos données restent dans votre base — aucun entraînement externe.",
      "Formation de votre équipe incluse : ajouter des documents, lire les analytics, ajuster le ton.",
    ],
    tools: ["RAG", "Groq AI (GPT-OSS)", "Vector DB", "Botpress", "WhatsApp API"],
    faq: [
      {
        q: "Sur quels canaux l'assistant peut-il répondre ?",
        a: "WhatsApp Business, votre site web (widget flottant) ou un espace interne. Le même cerveau — base de connaissances + règles d'escalade — alimente tous les canaux.",
      },
      {
        q: "L'assistant invente-t-il des réponses ?",
        a: "Non. Il fonctionne en RAG : ses réponses s'appuient sur vos documents (FAQ, PDF, catalogue) avec citations, et il transfère à un humain quand la réponse n'existe pas dans la base.",
      },
      {
        q: "Combien de temps pour le mettre en ligne ?",
        a: "5 à 10 jours ouvrés : ingestion de vos documents, prototype testé avec vos vraies questions clients, intégration du canal et formation de votre équipe — tout est inclus dans le pack.",
      },
      {
        q: "Quel moteur IA est utilisé ?",
        a: "Groq (GPT-OSS / Qwen) : des réponses en moins d'une seconde, en français, avec un coût par question très inférieur aux API classiques — et aucune dépendance à un fournisseur unique.",
      },
    ],
  },
  {
    id: "securite-web",
    title: "Audit & Sécurité des Applications Web",
    tagline: "Exploitez vos failles avant que d'autres ne le fassent",
    description:
      "Audit complet de vos applications web et APIs : XSS, injections SQL, CSRF, contrôle d'accès (RBAC), webhooks de paiement et sessions utilisateurs. Chaque faille est démontrée de façon contrôlée, documentée avec sa sévérité, puis corrigée et re-testée — durcissement avant mise en production inclus.",
    deliveryTime: "1 à 2 semaines par application",
    price: {
      kind: "devis",
      amountLabel: "Sur devis",
      note: "Devis gratuit après un appel de cadrage de 30 minutes",
    },
    deliverables: [
      "Rapport d'audit : vulnérabilités, sévérité et scénarios d'exploitation contrôlés",
      "Plan de correction priorisé (OWASP Top 10)",
      "Re-tests des failles corrigées — preuve par le test",
      "Sécurisation des webhooks de paiement et des sessions",
      "Atelier de restitution avec votre équipe technique",
    ],
    steps: [
      {
        title: "Périmètre & modèle de menaces",
        description:
          "Cibles, environnements de test isolés et autorisations écrites : tout est cadré avant le premier test.",
      },
      {
        title: "Tests d'intrusion",
        description:
          "SQLi, XSS, CSRF, IDOR, RBAC : chaque faille est démontrée sans impact sur vos données de production.",
      },
      {
        title: "Rapport & plan de correction",
        description:
          "Sévérité, preuves, correctifs recommandés : un document actionnable, pas une liste d'outils.",
      },
      {
        title: "Durcissement & re-test",
        description:
          "Correctifs implémentés avec vous, puis re-test complet avant la mise en production.",
      },
    ],
    examples: [
      {
        title: "Audit complet des vulnérabilités web et APIs",
        price: "sur devis — dès 600 000 FCFA",
        duration: "1 à 2 semaines",
        description:
          "XSS, injections SQL, CSRF et contrôle d'accès RBAC testés sur l'ensemble de votre surface d'attaque.",
      },
      {
        title: "Sécurisation des webhooks de paiement et prévention des doubles débits",
        price: "dès 400 000 FCFA",
        duration: "3 à 5 jours",
        description:
          "Signature HMAC des webhooks SasPay, idempotence des règlements et expiration des sessions vérifiées ligne par ligne.",
      },
      {
        title: "Durcissement de l'authentification et des sessions avant mise en production",
        price: "dès 350 000 FCFA",
        duration: "3 à 5 jours",
        description:
          "Checklist de production : en-têtes de sécurité, gestion des secrets, logs et sauvegardes — rien ne part en ligne sans validation.",
      },
    ],
    platformSlugs: ["faillelab", "ovyxora"],
    /** Architecture technique détaillée & livrables d'ingénierie. */
    architecture: [
      "Modèle de menaces applicatif : inventaire des surfaces (APIs, webhooks, uploads, sessions) avant tout test.",
      "Tests OWASP Top 10 : SQLi, XSS, CSRF, IDOR, SSRF, mauvaises configurations — uniquement sur environnement de test.",
      "Revue de code ciblée : validation des entrées, RBAC serveur, gestion des secrets et des logs, correctifs proposés en diff.",
      "Rapport d'audit : criticité, preuve d'exploitation reproductible, plan de remédiation priorisé.",
      "Re-test inclus : chaque faille corrigée est revérifiée avant clôture du dossier.",
    ],
    /** Cas d'usage sectoriels — Afrique & International. */
    sectorUseCases: [
      { sector: "Fintech & Paiements", africa: "Sécurisation des webhooks Mobile Money et prévention des doubles débits.", international: "Conformité des flux de paiement : idempotence, signature, fraîcheur des requêtes." },
      { sector: "SaaS B2B", africa: "Audit des portails clients avant lancement commercial : RBAC, isolation multi-tenant.", international: "Pentest pré-production et durcissement de la chaîne CI/CD (build vérifié)." },
      { sector: "Éducation & ONG", africa: "Protection des données étudiants et donateurs, durcissement des accès administrateurs.", international: "Évaluation des vulnérabilités des LMS et plateformes de dons." },
      { sector: "E-commerce", africa: "Blindage du checkout (paniers, coupons, uploads) contre les abus.", international: "Tests d'intrusion saisonniers avant les pics de trafic." },
    ],
    /** Garanties Clément Labs. */
    guarantees: [
      "Tests uniquement sur un environnement autorisé — aucun impact sur votre production.",
      "Rapport lisible par les métiers ET exploitable par les développeurs (diffs de correctifs).",
      "Re-test de toutes les failles corrigées inclus dans le forfait.",
      "Confidentialité stricte (NDA) : aucune donnée n'est copiée hors de votre infrastructure.",
    ],
    tools: ["OWASP Top 10", "Burp Suite", "Labs isolés (FailleLab)", "Next.js / Prisma", "PostgreSQL"],
    faq: [
      {
        q: "L'audit se fait-il sur la production ?",
        a: "Sur des environnements de test isolés, après un périmètre écrit ensemble. Si la production doit être testée, c'est avec une autorisation formelle, hors heures de pointe et sans impact sur vos données.",
      },
      {
        q: "Que contient le rapport final ?",
        a: "Pour chaque faille : sévérité, scénario d'exploitation contrôlé, preuve, correctif recommandé et re-test validé. Le tout priorisé selon l'OWASP Top 10 — un document actionnable, pas une liste d'outils.",
      },
      {
        q: "Corrigez-vous aussi les failles trouvées ?",
        a: "Oui, en option : correctifs implémentés avec vous, puis re-test complet avant la mise en production — durcissement de l'authentification, des sessions et des webhooks de paiement inclus.",
      },
      {
        q: "Travaillez-vous avec notre équipe technique ?",
        a: "Un atelier de restitution est inclus : votre équipe comprend chaque faille, sa cause racine et la manière d'éviter sa récurrence — la compétence reste en interne après la mission.",
      },
    ],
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
      "Intégration paiement SasPay (Mobile Money / carte / crypto)",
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
      "Les workflows construits par Clément Labs nous font gagner environ 12 heures par semaine. Le retour sur investissement a été atteint en deux mois. C'est simple : ça marche.",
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
    a: "Forfaits fixes pour les packs (aucun coût caché), et devis sur mesure pour les architectures SaaS — le devis est gratuit après un appel de 30 minutes. Les paiements se font via SasPay : Mobile Money (MTN, Moov, Celtiis), carte bancaire ou crypto.",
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
    items: ["n8n", "Make", "Agents IA", "RAG", "Botpress", "API Groq (GPT-OSS)"],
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
    title: "Fondation de l'agence Webgiverse",
    description:
      "Création de l'agence IA Webgiverse (webgiverse.vercel.app) pour regrouper les activités : automatisation IA, assistants virtuels, SaaS sur mesure et design UI/UX. Premiers clients récurrents avec portail de suivi dédié.",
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
