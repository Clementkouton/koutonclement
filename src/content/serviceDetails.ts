/* Détails métier par service : stack technique, tableau des formules (Starter / Croissance / Sur-mesure)
   et FAQ spécifique. Complète `services` de site.ts — clé = slug du service.
   Délais indicatifs par formule : 5–10 jours, 2–4 semaines, 6–12 semaines. */

export type ServicePack = {
  name: string;
  price: string;
  delay: string;
  pitch: string;
  features: string[];
};

export type ServiceFaq = { question: string; answer: string };

export type ServiceDetail = {
  stack: string[];
  packs: ServicePack[];
  faq: ServiceFaq[];
};

export const serviceDetails: Record<string, ServiceDetail> = {
  "developpement-web-saas": {
    stack: ["Next.js 15 (App Router)", "React 19", "TypeScript", "PostgreSQL", "Prisma ORM", "Tailwind CSS", "Stripe", "Docker / Vercel"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 1 500 000 FCFA",
        delay: "5–10 jours",
        pitch: "Un MVP fonctionnel pour valider votre idée auprès de vrais utilisateurs.",
        features: ["1 à 3 écrans clés + authentification", "Modèle de données simple", "Déploiement sur votre domaine", "1 semaine de corrections incluse"],
      },
      {
        name: "Croissance",
        price: "à partir de 3 500 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Une application métier complète avec rôles, paiements et tableau de bord.",
        features: ["RBAC multi-rôles et espaces clients", "Paiements Stripe ou Mobile Money", "Exports PDF/Excel et notifications email", "Documentation + formation des équipes"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (dès 6 000 000 FCFA)",
        delay: "6–12 semaines",
        pitch: "Un SaaS produit complet, prêt pour des centaines d'utilisateurs.",
        features: ["Architecture multi-tenant", "Intégrations API partenaires", "Supervision, sauvegardes et plan de reprise", "Maintenance et évolutions au forfait"],
      },
    ],
    faq: [
      {
        question: "Pouvez-vous reprendre un projet démarré par une autre équipe ?",
        answer:
          "Oui. Nous commençons par un audit technique du code existant (qualité, sécurité, tests), puis nous vous remettons un rapport honnête : reprise partielle, refactoring ciblé ou reconstruction. Le rapport est facturé forfaitairement et reste utile même si vous choisissez une autre équipe.",
      },
      {
        question: "Qui héberge l'application à la fin ?",
        answer:
          "Vous, sur le fournisseur de votre choix (Vercel, AWS, OVH…). Nous configurons tout et vous remettons les accès root. Aucune dépendance propriétaire : si vous partez, l'application vient avec vous.",
      },
      {
        question: "Que se passe-t-il si le périmètre change en cours de route ?",
        answer:
          "Le périmètre écrit au cadrage reste la référence. Toute demande hors périmètre fait l'objet d'un avenant chiffré avant exécution — jamais de facture surprise. Les petites retouches du périmètre validé sont incluses pendant la phase de recette.",
      },
    ],
  },
  "assistants-virtuels-rag": {
    stack: ["Claude / OpenAI", "RAG (recherche sémantique)", "pgvector / PostgreSQL", "Next.js", "n8n", "WhatsApp Business API", "LangChain"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 900 000 FCFA",
        delay: "5–10 jours",
        pitch: "Un assistant sur une base documentaire unique, déployé sur un canal.",
        features: ["Jusqu'à 500 documents indexés", "1 canal : site web ou WhatsApp", "Réponses sourcées avec citations", "Mesure du taux de réponse autonome"],
      },
      {
        name: "Croissance",
        price: "à partir de 2 200 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Un assistant multi-sources avec escalade humaine et supervision qualité.",
        features: ["Sources multiples (Notion, Drive, ERP)", "2 à 3 canaux simultanés", "Escalade vers un humain avec historique", "Tableau de bord qualité hebdomadaire"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (dès 4 000 000 FCFA)",
        delay: "6–12 semaines",
        pitch: "Un assistant intégré à vos outils métiers, avec actions automatiques.",
        features: ["Actions : création de tickets, CRM, ERP", "Base de connaissances auto-mise à jour", "Évaluation qualité automatisée (jeu de tests)", "SLA de maintenance et d'évolution"],
      },
    ],
    faq: [
      {
        question: "Comment garantir que l'assistant n'invente pas de réponses ?",
        answer:
          "Deux garde-fous : l'assistant ne peut répondre qu'à partir des documents indexés (pas de connaissances libres), et chaque réponse affiche ses sources. Si aucun passage pertinent n'est trouvé, il répond « je ne sais pas » et propose l'escalade humaine. Ce comportement est mesuré chaque semaine dans votre tableau de bord.",
      },
      {
        question: "Mes documents restent-ils confidentiels ?",
        answer:
          "Oui. L'ingestion se fait via des API configurées en confidentialité maximale (zéro entraînement des modèles), l'index reste dans votre base PostgreSQL, et une clause de confidentialité est signée. Vous pouvez supprimer un document et son index à tout moment.",
      },
      {
        question: "Que se passe-t-il quand un document change ?",
        answer:
          "Le pipeline d'ingestion détecte les mises à jour (fréquence paramétrable, typiquement quotidienne) et ré-indexe les passages modifiés. L'assistant cite toujours la version la plus récente du document.",
      },
    ],
  },
  "audit-securite-web": {
    stack: ["OWASP Top 10 / ASVS", "Burp Suite / ZAP", "Tests IDOR & RBAC", "npm audit / Snyk", "CSP & en-têtes de sécurité", "Revue de code TypeScript"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 500 000 FCFA",
        delay: "5–10 jours",
        pitch: "Le scan ciblé avant un lancement : les checks qui détectent 80 % des failles.",
        features: ["OWASP Top 10 automatisé + manuel ciblé", "En-têtes de sécurité et configuration TLS", "Rapport priorisé avec preuves", "Restitution en visio d'une heure"],
      },
      {
        name: "Croissance",
        price: "à partir de 1 200 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Un audit complet application + API avec correctifs appliqués.",
        features: ["Tests d'autorisation approfondis (IDOR)", "Revue du code des zones critiques", "Correctifs appliqués et re-testés", "Checklist sécurité réutilisable"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis",
        delay: "6–12 semaines (accompagnement continu)",
        pitch: "Un partenaire sécurité au fil de l'eau : audits réguliers et garde-fous CI.",
        features: ["Audit à chaque release majeure", "Garde-fous automatisés dans la CI", "Formation sécurité de vos développeurs", "Procédure de réponse à incident"],
      },
    ],
    faq: [
      {
        question: "L'audit peut-il casser ma production ?",
        answer:
          "Non. Les tests agressifs sont exécutés sur un environnement de recette que nous vous aidons à préparer ; en production, seuls des contrôles non intrusifs sont menés. Le périmètre et les règles d'engagement sont écrits et signés avant le premier test.",
      },
      {
        question: "Que contient concrètement le rapport ?",
        answer:
          "Chaque vulnérabilité : criticité (CVSS), preuve reproduisible, impact métier, correctif recommandé avec extrait de code. Le rapport se termine par un plan de remédiation priorisé, utilisable directement par votre équipe technique.",
      },
      {
        question: "L'audit remplace-t-il une certification ?",
        answer:
          "Non, il la prépare : il couvre la partie technique des exigences OWASP et RGPD (sécurité du traitement). Nous vous disons franchement quand une certification formelle (ISO 27001, SOC 2) nécessite un organisme accrédité.",
      },
    ],
  },
  "acculturation-ia": {
    stack: ["ChatGPT / Claude", "Bibliothèques de prompts", "Cadre d'usage & confidentialité", "Ateliers pratiques", "Suivi d'adoption"],
    packs: [
      {
        name: "Starter",
        price: "350 000 FCFA / session",
        delay: "5–10 jours (1 session de 3 h)",
        pitch: "Une session d'initiation pour une équipe, sur vos cas d'usage réels.",
        features: ["Session de 3 h jusqu'à 12 personnes", "5 prompts métiers prêts à l'emploi", "Charte d'usage express", "Support PDF remis"],
      },
      {
        name: "Croissance",
        price: "à partir de 900 000 FCFA",
        delay: "2–4 semaines (programme complet)",
        pitch: "Un programme multi-équipes avec bibliothèque de prompts et suivi d'adoption.",
        features: ["3 sessions + 2 office hours", "Bibliothèque de 50+ prompts métiers", "Charte d'usage complète", "Rapport d'adoption à 30 jours"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis",
        delay: "6–12 semaines",
        pitch: "Un plan de transformation : champions IA, ateliers récurrents, mesure continue.",
        features: ["Formation de champions internes", "Ateliers mensuels par pôle", "KPIs d'adoption trimestriels", "Hotline IA pour les équipes"],
      },
    ],
    faq: [
      {
        question: "Faut-il savoir coder pour participer ?",
        answer:
          "Non, aucun prérequis technique. Les ateliers s'adressent aux équipes métier : marketing, RH, administration, direction. Tout se pratique sur les outils que vous utilisez déjà, avec vos propres documents et tâches.",
      },
      {
        question: "Les participants utilisent quel outil ?",
        answer:
          "ChatGPT ou Claude en version gratuite pour démarrer — nous vous aidons à choisir selon vos contraintes de confidentialité. Les abonnements payants sont recommandés mais jamais imposés ; la méthode s'applique aux deux.",
      },
      {
        question: "Comment mesurez-vous le retour ?",
        answer:
          "Chaque participant choisit une tâche réelle au début de la session et la refait avec l'IA à la fin : le temps gagné est mesuré sur place. Un rapport d'adoption à 30 jours recense les usages réellement adoptés par l'équipe.",
      },
    ],
  },
  "audit-ia": {
    stack: ["Cartographie de processus", "Analyse de retour sur investissement", "Tests de faisabilité", "Revue de conformité RGPD", "Feuille de route priorisée"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 750 000 FCFA",
        delay: "5–10 jours",
        pitch: "Le diagnostic express : où l'IA rapporte vraiment chez vous, et où elle ne rapporte rien.",
        features: ["Entretiens avec 3 à 5 équipes", "Top 3 des cas d'usage chiffrés", "Estimation temps gagné / coût", "Présentation des résultats à la direction"],
      },
      {
        name: "Croissance",
        price: "à partir de 1 800 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Un audit complet avec prototypes de faisabilité sur vos données.",
        features: ["Cartographie de tous les processus", "2 prototypes de faisabilité inclus", "Analyse de conformité RGPD", "Feuille de route sur 12 mois"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis",
        delay: "6–12 semaines",
        pitch: "Audit + accompagnement du premier déploiement, mesure d'impact incluse.",
        features: ["Pilote déployé et mesuré", "Plan de conduite du changement", "Gouvernance IA écrite", "Bilan d'impact à 3 mois"],
      },
    ],
    faq: [
      {
        question: "Et si l'audit conclut que l'IA ne sert à rien chez nous ?",
        answer:
          "C'est un résultat, pas un échec — et il vous évite des mois de développement inutile. Dans ce cas le rapport recommande des alternatives (automatisation classique, réorganisation de processus) et le coût de l'audit reste le seul coût.",
      },
      {
        question: "Sur quelles données l'audit s'appuie-t-il ?",
        answer:
          "Sur les vôtres : entretiens, mesures de temps passé, échantillons de documents et de workflows. Aucune donnée ne quitte votre environnement sans accord écrit ; les prototypes tournent en confidentialité maximale.",
      },
      {
        question: "Qui participe à l'audit ?",
        answer:
          "Un sponsor (direction), un responsable de chaque processus étudié et un référent technique. Comptez 1 à 2 heures d'entretien par équipe — nous travaillons autour de vos contraintes d'agenda.",
      },
    ],
  },
  "automatisation-ia": {
    stack: ["n8n (self-hosted ou cloud)", "WhatsApp Business API", "Gmail / Outlook API", "CRM & ERP (webhooks)", "OpenAI / Claude", "PostgreSQL"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 600 000 FCFA",
        delay: "5–10 jours",
        pitch: "Un workflow unique qui élimine une tâche répétitive identifiable.",
        features: ["1 workflow en production", "2 à 3 outils connectés", "Supervision humaine aux décisions clés", "Mesure du temps gagné"],
      },
      {
        name: "Croissance",
        price: "à partir de 1 500 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Plusieurs workflows chaînés avec tableau de bord et alertes.",
        features: ["3 à 5 workflows interconnectés", "Tableau de bord d'exécutions", "Alertes d'échec (email, WhatsApp)", "Procédures de reprise écrites"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (dès 3 000 000 FCFA)",
        delay: "6–12 semaines",
        pitch: "L'automatisation de bout en bout d'un processus métier complet.",
        features: ["Processus complet sans ressaisie", "Agents IA supervisés aux points sensibles", "Environnements dev / prod séparés", "Formation et transfert de supervision"],
      },
    ],
    faq: [
      {
        question: "n8n, Make ou Zapier : lequel utilisez-vous ?",
        answer:
          "n8n par défaut : auto-hébergé (vos données restent chez vous), nœuds IA natifs, coût par exécution très inférieur à Make ou Zapier dès que vous dépassez quelques milliers d'exécutions mensuelles. Nous utilisons Make ou Zapier quand le client y est déjà investi et que le volume le permet.",
      },
      {
        question: "Que se passe-t-il quand un workflow échoue ?",
        answer:
          "Chaque workflow embarque sa gestion d'erreur : nouvelle tentative automatique, puis alerte humaine (email ou WhatsApp) avec le contexte de l'échec. Les procédures de reprise manuelle sont écrites et livrées — l'automatisation ne vous rend jamais prisonnier.",
      },
      {
        question: "Les automatisations respectent-elles les règles métier ?",
        answer:
          "Oui : les décisions sensibles (remise commerciale, refus de dossier, envoi client) passent toujours par une validation humaine dans le flux. L'IA prépare, l'humain tranche — et le journal complet des décisions reste consultable.",
      },
    ],
  },
  "produit-ia-ops": {
    stack: ["Next.js + TypeScript", "Claude / OpenAI en production", "Évaluation qualité automatisée", "Monitoring des coûts d'inférence", "PostgreSQL + pgvector", "Docker / CI-CD"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 2 000 000 FCFA",
        delay: "5–10 jours (phase 1)",
        pitch: "La première tranche : prototype fonctionnel avec architecture production-ready.",
        features: ["Prototype déployé et testable", "Architecture documentée", "Estimation des coûts d'inférence", "Jalons des phases suivantes chiffrés"],
      },
      {
        name: "Croissance",
        price: "à partir de 5 000 000 FCFA",
        delay: "2–4 semaines (phase 2)",
        pitch: "De la démo au produit : évaluations, garde-fous, monitoring et première vraie charge.",
        features: ["Jeu d'évaluation qualité automatisé", "Garde-fous et escalade humaine", "Monitoring qualité + coûts", "Beta avec vos premiers utilisateurs"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis",
        delay: "6–12 semaines (programme complet)",
        pitch: "Un produit IA complet avec opérations : runbook, on-call, amélioration continue.",
        features: ["Runbook et procédures d'exploitation", "Supervision et alerting 24/7", "Boucle d'amélioration continue", "Revue qualité et coûts mensuelle"],
      },
    ],
    faq: [
      {
        question: "Comment maîtrisez-vous les coûts d'inférence en production ?",
        answer:
          "Le coût par requête est suivi dès le jour un : modèles dimensionnés par tâche (petit modèle par défaut, gros modèle en escalade), cache des réponses fréquentes, limites par utilisateur. Le tableau de bord des coûts est partagé avec vous chaque mois.",
      },
      {
        question: "Un produit IA, c'est fiable au quotidien ?",
        answer:
          "Avec les garde-fous corrects, oui : jeu d'évaluation automatisé exécuté à chaque changement de prompt ou de modèle, seuils de qualité qui bloquent la mise en production, escalade humaine sur les cas incertains. La fiabilité est une discipline de processus, pas une promesse.",
      },
      {
        question: "Qui gère l'exploitation après le lancement ?",
        answer:
          "Au choix : votre équipe (avec le runbook et la formation que nous livrons) ou nous, via un forfait d'exploitation mensuel avec engagement de service. Le transfert de compétences est toujours inclus dans le périmètre.",
      },
    ],
  },
  "agence-n8n": {
    stack: ["n8n enterprise / community", "Nœuds IA & agents n8n", "PostgreSQL / Redis", "Git & environnements dev/prod", "Webhooks & API REST", "Supervision Uptime"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 400 000 FCFA / workflow",
        delay: "5–10 jours",
        pitch: "Un workflow n8n conçu, documenté et surveillé par des experts.",
        features: ["Workflow en production", "Documentation visuelle du flux", "Gestion d'erreurs intégrée", "1 mois de supervision offert"],
      },
      {
        name: "Croissance",
        price: "à partir de 1 000 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Un parc de workflows avec bibliothèque de sous-workflows réutilisables.",
        features: ["Architecture de sous-workflows", "Identifiants et secrets centralisés", "Tableau de bord d'exécutions", "Revue trimestrielle du parc"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (forfait mensuel)",
        delay: "6–12 semaines puis continu",
        pitch: "Votre équipe n8n externalisée : conception, supervision et évolutions continues.",
        features: ["Instance n8n gérée (MAJ, sauvegardes)", "Évolutions mensuelles incluses", "Astreinte sur les échecs critiques", "Rapport d'exécution mensuel"],
      },
    ],
    faq: [
      {
        question: "Auto-hébergé ou cloud n8n ?",
        answer:
          "Auto-hébergé si vos données sont sensibles ou vos volumes élevés (coût par exécution quasi nul) — nous installons et gérons l'instance. Cloud si vous voulez démarrer sans infrastructure. La recommandation est argumentée par écrit dans la proposition.",
      },
      {
        question: "Pouvez-vous reprendre des workflows existants mal construits ?",
        answer:
          "Oui, c'est un cas fréquent : re-documentation, ajout de gestion d'erreurs, découpage en sous-workflows réutilisables, centralisation des identifiants. La reprise commence toujours par un inventaire critiqué de l'existant.",
      },
      {
        question: "Comment les secrets sont-ils gérés ?",
        answer:
          "Dans le gestionnaire d'identifiants de n8n, jamais en clair dans les workflows ; pour les instances auto-hébergées, chiffrement au repos et rotation documentée. Aucun secret ne circule par email ou WhatsApp.",
      },
    ],
  },
  "agence-agent-ia": {
    stack: ["Claude / OpenAI (agents)", "Outils et MCP", "Journal d'actions & audit", "Validation humaine (human-in-the-loop)", "Supervision en temps réel", "PostgreSQL"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 1 200 000 FCFA",
        delay: "5–10 jours",
        pitch: "Un agent sur une tâche précise et répétable, supervisé à chaque étape.",
        features: ["1 agent, périmètre écrit", "Journal d'actions complet", "Validation humaine systématique", "Mesure du taux de réussite"],
      },
      {
        name: "Croissance",
        price: "à partir de 2 800 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Des agents connectés à vos outils, avec escalade et statistiques.",
        features: ["2 à 3 agents coordonnés", "Intégrations CRM / ERP / email", "Escalade humaine intelligente", "Rapport de performance hebdomadaire"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (dès 5 000 000 FCFA)",
        delay: "6–12 semaines",
        pitch: "Un système d'agents autonomes fiables pour un processus métier complet.",
        features: ["Orchestration multi-agents", "Batterie de tests de comportement", "Garde-fous et limites d'action écrites", "Exploitation et amélioration continue"],
      },
    ],
    faq: [
      {
        question: "Un agent peut-il agir sans supervision ?",
        answer:
          "Uniquement sur les actions que vous avez explicitement libérées après période probatoire : lecture, classement, brouillons. Toute action irréversible (envoi client, paiement, suppression) reste en validation humaine par défaut — c'est écrit dans le périmètre de l'agent.",
      },
      {
        question: "Comment mesurez-vous la fiabilité d'un agent ?",
        answer:
          "Taux de réussite par type de tâche, taux d'escalade, temps de traitement moyen et nombre d'interventions humaines, suivis chaque semaine dans le Portail Client. Un agent qui régresse est automatiquement signalé par le tableau de bord.",
      },
      {
        question: "Que se passe-t-il si l'agent « part en vrille » ?",
        answer:
          "Limite d'actions par exécution, liste blanche d'outils, plafond de coûts par jour et arrêt d'urgence manuel. En cas de comportement hors périmètre, l'agent est suspendu et le cas est journalisé pour analyse.",
      },
    ],
  },
  "agence-claude": {
    stack: ["Claude (API & console)", "Projects & Artifacts", "Claude Code (CLI)", "MCP (Model Context Protocol)", "Évaluation qualité", "RAG pgvector"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 800 000 FCFA",
        delay: "5–10 jours",
        pitch: "Claude intégré à un cas d'usage précis, avec prompts et garde-fous testés.",
        features: ["Intégration API Claude", "Prompts versionnés (Git)", "Garde-fous et coût par requête", "Jeu de tests initial"],
      },
      {
        name: "Croissance",
        price: "à partir de 1 800 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Claude connecté à vos données et outils via MCP, avec évaluation continue.",
        features: ["Serveurs MCP sur vos sources", "Pipeline RAG avec citations", "Évaluation qualité automatisée", "Tableau de bord coûts / qualité"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (dès 3 500 000 FCFA)",
        delay: "6–12 semaines",
        pitch: "Claude au cœur de votre produit ou de vos opérations internes.",
        features: ["Claude Code pour vos équipes dev", "Agents MCP multi-outils", "Runbook d'exploitation et revue mensuelle", "Formation des équipes internes"],
      },
    ],
    faq: [
      {
        question: "Pourquoi Claude plutôt qu'un autre modèle ?",
        answer:
          "Pour les documents longs, le raisonnement structuré et la rédaction en français, Claude est notre choix par défaut — mais nous restons neutres : si GPT ou un modèle open-source est plus adapté à votre cas et à votre budget, la recommandation écrite le dira.",
      },
      {
        question: "Qu'est-ce que MCP apporte concrètement ?",
        answer:
          "MCP (Model Context Protocol) connecte Claude à vos outils (bases de données, fichiers, API) de façon standardisée et contrôlable : chaque outil exposé est une permission explicite, révocable, journalisée. C'est la base d'intégrations sûres plutôt que de bricolages ad hoc.",
      },
      {
        question: "Les coûts d'API Claude sont-ils prévisibles ?",
        answer:
          "Oui si ils sont encadrés : dimensionnement des prompts, cache de contextes fréquents, plafonds par usage et alertes. La proposition inclut une estimation du coût mensuel à votre volume réel, revue chaque mois avec vous.",
      },
    ],
  },
  "agence-openai": {
    stack: ["GPT-4o / séries GPT", "Assistants API", "Embeddings & RAG", "Fonctions / outils structurés", "Évaluation qualité automatisée", "Next.js"],
    packs: [
      {
        name: "Starter",
        price: "à partir de 800 000 FCFA",
        delay: "5–10 jours",
        pitch: "Une intégration OpenAI sur un cas d'usage unique, cadrée et mesurée.",
        features: ["Intégration API (chat, extraction, classification)", "Prompts versionnés et testés", "Estimation des coûts par usage", "Garde-fous d'entrée et de sortie"],
      },
      {
        name: "Croissance",
        price: "à partir de 1 800 000 FCFA",
        delay: "2–4 semaines",
        pitch: "Une fonctionnalité IA complète dans votre produit, avec évaluation continue.",
        features: ["RAG sur vos données (embeddings)", "Appels d'outils structurés", "Jeu d'évaluation automatisé", "Suivi qualité et coûts mensuel"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis (dès 3 500 000 FCFA)",
        delay: "6–12 semaines",
        pitch: "Une expérience IA différenciante : multi-agents, voix, génération structurée.",
        features: ["Architecture multi-modèles", "Orchestration d'agents spécialisés", "Optimisation des coûts (cache, routing)", "Exploitation et revue mensuelle"],
      },
    ],
    faq: [
      {
        question: "Comment empêcher les réponses hors sujet ou dangereuses ?",
        answer:
          "Trois couches : validation stricte des entrées (longueur, injection de prompts), cadrage du comportement par prompts système testés, et vérification des sorties (formats JSON contraints, filtres de contenu). Chaque couche est testée par un jeu d'évaluation qui tourne à chaque modification.",
      },
      {
        question: "Faut-il entraîner un modèle sur nos données ?",
        answer:
          "Presque jamais : RAG + bons prompts couvrent la grande majorité des besoins, sans entraînement, avec des données qui restent chez vous. Le fine-tuning n'est recommandé que sur des cas très spécifiques, après que le RAG a montré ses limites — mesurées, pas supposées.",
      },
      {
        question: "Êtes-vous verrouillés sur OpenAI ?",
        answer:
          "Non : nous abstrayons l'appel modèle dans une couche unique. Si le prix, la latence ou la conformité le justifient, passer à Claude ou à un modèle open-source se fait en jours, pas en mois — c'est une exigence d'architecture que nous imposons.",
      },
    ],
  },
  "coaching-dirigeant-ia": {
    stack: ["Ateliers 1:1 confidentiels", "Cartographie d'opportunités", "Suivi de décisions", "Revues trimestrielles", "Réseau de partenaires techniques"],
    packs: [
      {
        name: "Starter",
        price: "250 000 FCFA / mois",
        delay: "Démarrage en 5–10 jours",
        pitch: "Un sparring partner IA mensuel pour trancher vos arbitrages.",
        features: ["2 séances mensuelles (visio)", "Compte rendu et décisions après chaque séance", "Accès WhatsApp pour les questions urgentes", "Sans engagement de durée"],
      },
      {
        name: "Croissance",
        price: "600 000 FCFA / mois",
        delay: "2–4 semaines pour le diagnostic initial",
        pitch: "Un accompagnement continu : diagnostic, roadmap IA, suivi des chantiers.",
        features: ["Diagnostic complet des opportunités", "Roadmap IA sur 12 mois", "4 séances mensuelles + revue trimestrielle", "Revue des indicateurs des chantiers"],
      },
      {
        name: "Sur-mesure",
        price: "sur devis",
        delay: "6–12 semaines",
        pitch: "Pour les dirigeants qui transforment toute l'organisation.",
        features: ["Séances avec le comité de direction", "Gouvernance IA et chartes d'usage", "Sélection et supervision des prestataires", "Bilan d'impact semestriel"],
      },
    ],
    faq: [
      {
        question: "En quoi un coaching diffère-t-il de la formation ?",
        answer:
          "La formation monte vos équipes en compétence ; le coaching vous aide, dirigeant, à décider : quels chantiers lancer, quel budget engager, quels fournisseurs choisir, quels risques accepter. Les deux sont complémentaires et souvent enchaînés.",
      },
      {
        question: "Vendez-vous aussi les projets dont vous parlez ?",
        answer:
          "Nous pouvons les réaliser — mais la recommandation reste opposable : si un projet doit être fait par un autre prestataire ou en interne, le compte rendu le dit clairement, avec les critères de choix. Notre intérêt est une relation de conseil longue, pas une vente courte.",
      },
      {
        question: "Combien de temps avant de voir des résultats ?",
        answer:
          "Les premières décisions concrètes tombent dès la deuxième séance (chantiers à lancer, à arrêter, à chiffrer). Les résultats mesurables arrivent typiquement en un trimestre, avec les indicateurs définis ensemble dès la première séance.",
      },
    ],
  },
};
