/* Offres, tarifs et éléments de réassurance — centralisés ici (règle CLAUDE.md n°4).
   Tarifs indicatifs en FCFA pour le marché béninois ; ajustables dans ce seul fichier. */

export type ServicePricing = {
  priceFrom: string;
  duration: string;
  guarantee: string;
};

export const servicePricing: Record<string, ServicePricing> = {
  "developpement-web-saas": {
    priceFrom: "À partir de 1 500 000 FCFA",
    duration: "6 à 12 semaines",
    guarantee: "Code 100 % à votre nom + documentation complète",
  },
  "assistants-virtuels-rag": {
    priceFrom: "À partir de 900 000 FCFA",
    duration: "3 à 5 semaines",
    guarantee: "Taux de réponse autonome mesuré dès le premier mois",
  },
  "audit-securite-web": {
    priceFrom: "À partir de 500 000 FCFA",
    duration: "1 à 2 semaines",
    guarantee: "Rapport priorisé + correctifs re-testés",
  },
  "acculturation-ia": {
    priceFrom: "À partir de 350 000 FCFA / session",
    duration: "2 à 6 semaines (programme complet)",
    guarantee: "Bibliothèque de prompts métiers remise à l'issue",
  },
  "audit-ia": {
    priceFrom: "À partir de 750 000 FCFA",
    duration: "2 à 3 semaines",
    guarantee: "Feuille de route priorisée par retour sur investissement",
  },
  "automatisation-ia": {
    priceFrom: "À partir de 600 000 FCFA / workflow",
    duration: "1 à 4 semaines",
    guarantee: "Mesure d'impact : temps gagné et volumes traités",
  },
  "produit-ia-ops": {
    priceFrom: "À partir de 2 000 000 FCFA",
    duration: "6 à 10 semaines",
    guarantee: "Monitoring qualité + coûts d'inférence dès le jour 1",
  },
  "agence-n8n": {
    priceFrom: "À partir de 400 000 FCFA / workflow",
    duration: "1 à 3 semaines",
    guarantee: "Environnements dev / prod séparés et documentés",
  },
  "agence-agent-ia": {
    priceFrom: "À partir de 1 200 000 FCFA",
    duration: "4 à 8 semaines",
    guarantee: "Journal d'actions complet + validation humaine",
  },
  "agence-claude": {
    priceFrom: "À partir de 800 000 FCFA",
    duration: "2 à 6 semaines",
    guarantee: "Estimation des coûts par usage livrée avec l'intégration",
  },
  "agence-openai": {
    priceFrom: "À partir de 800 000 FCFA",
    duration: "2 à 6 semaines",
    guarantee: "Jeu d'évaluation qualité automatisé inclus",
  },
  "coaching-dirigeant-ia": {
    priceFrom: "250 000 FCFA / mois",
    duration: "Engagement mensuel, bilan trimestriel",
    guarantee: "Compte rendu et décisions après chaque séance",
  },
};

export type FormationPricing = {
  price: string;
  groupPrice: string;
  nextSession: string;
  includes: string[];
};

export const formationPricing: Record<string, FormationPricing> = {
  "formation-ia": {
    price: "150 000 FCFA / participant",
    groupPrice: "Groupe de 8 à 12 : 900 000 FCFA (intra-entreprise)",
    nextSession: "Prochaine session : 15 janvier 2026 (remote) — 22 janvier 2026 (Cotonou)",
    includes: [
      "Support de cours complet et exercices corrigés",
      "Bibliothèque de prompts métiers (50+ prompts prêts à l'emploi)",
      "Charte d'usage de l'IA personnalisée pour votre organisation",
      "Point de suivi à 30 jours inclus",
    ],
  },
  "formation-claude": {
    price: "150 000 FCFA / participant",
    groupPrice: "Groupe de 8 à 12 : 900 000 FCFA (intra-entreprise)",
    nextSession: "Prochaine session : 29 janvier 2026 (remote)",
    includes: [
      "Support de cours et modèles de Projects réutilisables",
      "Bibliothèque de connecteurs MCP recommandés",
      "Accès au groupe d'entraide des alumni (WhatsApp)",
      "Correction personnalisée de votre projet final",
    ],
  },
  "formation-claude-code": {
    price: "250 000 FCFA / développeur",
    groupPrice: "Équipe de 4 à 8 développeurs : 1 400 000 FCFA (intra-entreprise)",
    nextSession: "Prochaine session : 5-6 février 2026 (remote)",
    includes: [
      "Dépôt Git d'exercices avec corrections pas à pas",
      "Modèle de CLAUDE.md prêt à adapter à votre base de code",
      "Checklist de sécurité agent (permissions, secrets, CI)",
      "Suivi post-formation à 2 semaines",
    ],
  },
  "formation-microsoft-copilot": {
    price: "150 000 FCFA / participant",
    groupPrice: "Groupe de 8 à 12 : 900 000 FCFA (intra-entreprise)",
    nextSession: "Prochaine session : 12 février 2026 (remote) — 19 février 2026 (Cotonou)",
    includes: [
      "Support de cours par application (Word, Excel, Outlook, Teams, PowerPoint)",
      "Plan d'adoption M365 prêt à déployer",
      "Modèle de charte d'usage Copilot",
      "Point de suivi à 30 jours inclus",
    ],
  },
};

export type PricingPlan = {
  name: string;
  price: string;
  priceNote: string;
  duration: string;
  audience: string;
  features: string[];
  highlighted: boolean;
  cta: { label: string; href: string };
};

export const pricingPlans: PricingPlan[] = [
  {
    name: "Audit & cadrage",
    price: "0 FCFA",
    priceNote: "Gratuit et sans engagement",
    duration: "45 minutes à 1 heure",
    audience: "Pour toute entreprise qui veut démarrer du bon pied",
    features: [
      "Cartographie de vos processus et de vos outils",
      "Identification des 3 automatisations les plus rentables",
      "Estimation de gain : temps économisé et volumes",
      "Proposition chiffrée par poste, valable 60 jours",
      "Recommandation d'outils argumentée (sans revente)",
    ],
    highlighted: false,
    cta: { label: "Réserver mon audit", href: "/contact" },
  },
  {
    name: "Sprint automatisation",
    price: "à partir de 600 000 FCFA",
    priceNote: "Par workflow, devis détaillé avant démarrage",
    duration: "2 à 4 semaines",
    audience: "Pour débloquer rapidement un processus qui coûte cher",
    features: [
      "Un workflow automatisé complet, en production",
      "Intégrations : WhatsApp, email, CRM, ERP, Google Workspace",
      "Supervision humaine aux points de décision",
      "Tableau de mesure d'impact (temps gagné, volumes)",
      "Formation de votre équipe à la supervision",
      "Documentation et procédures de reprise",
    ],
    highlighted: true,
    cta: { label: "Lancer mon sprint", href: "/contact" },
  },
  {
    name: "Produit dédié",
    price: "à partir de 1 500 000 FCFA",
    priceNote: "Forfait par phases, jalons validés avec vous",
    duration: "6 à 12 semaines",
    audience: "Pour une plateforme SaaS ou un assistant IA complet",
    features: [
      "Application web ou agent IA livré en production",
      "Conception : maquettes et modèle de données validés",
      "Démonstrations hebdomadaires via le Portail Client",
      "Code source complet dans un dépôt Git à votre nom",
      "Documentation technique et formation des équipes",
      "Maintenance et évolutions en option",
    ],
    highlighted: false,
    cta: { label: "Discuter de mon produit", href: "/contact" },
  },
];

export const companyStats: { value: string; label: string; detail: string }[] = [
  { value: "6+", label: "Projets en production", detail: "Plateformes, assistants IA et automatisations utilisés au quotidien" },
  { value: "1 200", label: "Leads qualifiés / mois", detail: "Volume traité automatiquement par le bot WhatsApp en production" },
  { value: "148", label: "Utilisateurs sur une session", detail: "Record porté par la plateforme StageTrack en 2025" },
  { value: "< 24h", label: "Délai de réponse", detail: "À toute demande, jours ouvrés — souvent le jour même" },
];

export const guarantees: { title: string; detail: string }[] = [
  {
    title: "Code & données 100 % à vous",
    detail: "Dépôt Git à votre nom, documentation complète, zéro verrouillage propriétaire.",
  },
  {
    title: "Livraisons hebdomadaires",
    detail: "Démonstration chaque semaine dans le Portail Client — vous voyez, vous testez, vous validez.",
  },
  {
    title: "Réponse sous 24 h ouvrées",
    detail: "Chaque demande reçoit une réponse personnelle, pas un accusé de réception automatique.",
  },
  {
    title: "Zéro entraînement sur vos données",
    detail: "Les intégrations IA sont configurées en confidentialité maximale, contractuellement.",
  },
];

export const values: { title: string; detail: string }[] = [
  {
    title: "Du concret, jamais de démo",
    detail:
      "Chaque livrable est mis en production et mesure son impact réel. Nous ne vendons pas des maquettes : nous livrons des outils que vos équipes utilisent le lendemain.",
  },
  {
    title: "La transparence par défaut",
    detail:
      "Prix par poste, délais annoncés, avancement visible dans le Portail Client. Si une estimation change, vous le savez avant que le budget bouge, jamais après.",
  },
  {
    title: "Votre indépendance d'abord",
    detail:
      "Nous choisissons des technologies éprouvées et documentées, nous transférons la connaissance et nous vous laissons le code. Vous pouvez continuer sans nous — c'est notre garantie de qualité.",
  },
  {
    title: "La sécurité non négociable",
    detail:
      "OWASP, contrôle d'accès par rôles, validation stricte des entrées, confidentialité des données : ces sujets sont traités dès la conception, jamais rattrapés à la fin.",
  },
];

export const timeline: { period: string; title: string; detail: string }[] = [
  {
    period: "Formation",
    title: "Master 2 Génie Logiciel — IFRI",
    detail:
      "KOUTON Clément se forme à l'Institut de Formation et de Recherche Informatique du Bénin : architecture logicielle, bases de données, sécurité. Premier projets client pendant les études.",
  },
  {
    period: "Lancement",
    title: "Premiers clients & Clément Labs",
    detail:
      "Projets freelance pour des instituts, cabinets et PME : plateformes de suivi, automatisations WhatsApp, premiers audits de sécurité. Le portfolio Clément Labs documente ces réalisations.",
  },
  {
    period: "Structure",
    title: "Naissance de Webgiverse",
    detail:
      "Les demandes se répètent : il faut une structure. Webgiverse est créée pour industrialiser la méthode — Portail Client, livraisons hebdomadaires, standards de sécurité écrits.",
  },
  {
    period: "Aujourd'hui",
    title: "Agence IA & Software, Bénin et au-delà",
    detail:
      "Une équipe et un réseau de partenaires pour servir PME, institutions et éditeurs de logiciels, au Bénin (Cotonou, Abomey-Calavi, Lokossa) et en remote à l'international.",
  },
];

export const contactChannels: { label: string; value: string; href?: string; detail: string }[] = [
  {
    label: "WhatsApp (le plus rapide)",
    value: "+229 01 00 00 00 00",
    detail: "Réponse en général en moins d'une heure pendant les jours ouvrés.",
  },
  {
    label: "Email",
    value: "contact@webgiverse.com",
    href: "mailto:contact@webgiverse.com",
    detail: "Pour les demandes détaillées, cahiers des charges et appels d'offres.",
  },
  {
    label: "Horaires",
    value: "Lundi - Vendredi, 8h - 18h (GMT+1)",
    detail: "Urgences production : procédure dédiée pour les clients sous contrat de maintenance.",
  },
  {
    label: "Bureaux",
    value: "Cotonou · Abomey-Calavi · Lokossa",
    detail: "Rendez-vous en présentiel au Bénin, visioconférence pour l'international.",
  },
];
