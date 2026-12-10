/* Playbooks complets, lisibles en ligne sur /ressources/playbooks/[slug].
   Chaque playbook est un guide opérationnel : sections, paragraphes et check-lists. */

export type PlaybookSection = {
  heading: string;
  paragraphs: string[];
  list?: string[];
};

export type Playbook = {
  slug: string;
  title: string;
  description: string;
  readTime: string;
  tag: string;
  level: string;
  sections: PlaybookSection[];
};

export const playbooks: Playbook[] = [
  {
    slug: "claude-code-n8n",
    title: "Playbook : Claude Code × n8n — construire un workflow d'automatisation en une journée",
    description:
      "La méthode exacte que nous utilisons chez les clients pour passer d'un processus manuel à un workflow n8n en production, avec Claude Code comme pair de programmation, en une journée de travail.",
    readTime: "18 min",
    tag: "Automatisation",
    level: "Intermédiaire — bases de n8n et d'un terminal recommandées",
    sections: [
      {
        heading: "Avant 9h : cadrer la tâche et écrire le contrat de sortie",
        paragraphs: [
          "La plupart des automatisations échouent par sous-définition, pas par technique. Avant d'ouvrir n8n, écrivez en une phrase ce que le workflow produit, à quelle fréquence, et ce qui déclenche une validation humaine. Exemple concret : « chaque email de devis fournisseur reçu devient une ligne comparée à l'historique dans le CRM, avec alerte si l'écart dépasse 8 % ».",
          "Cette phrase devient votre contrat de sortie : c'est elle qui décide des nœuds nécessaires, des données à collecter et du point de contrôle humain. Chez Webgiverse, aucune automatisation ne démarre sans ce contrat écrit et validé par le propriétaire du processus.",
        ],
        list: [
          "Sortie attendue : où, sous quel format, à quelle fréquence",
          "Déclencheur : email, webhook, horaire, événement applicatif",
          "Cas limites à traiter dès le départ : pièce jointe illisible, doublon, champ manquant",
          "Point de validation humaine obligatoire : remise commerciale, envoi client, refus",
        ],
      },
      {
        heading: "9h–11h : construire le squelette du workflow dans n8n",
        paragraphs: [
          "Commencez par la voie heureuse : déclencheur, un ou deux nœuds de transformation, sortie. Résistez à la tentation de brancher l'IA tout de suite — d'abord prouvez que les données circulent correctement d'un bout à l'autre. Un workflow qui plante sur des données illisibles doit le faire tôt et bruyamment, pas silencieusement à la fin.",
          "Nommez vos nœuds comme du code : « extract-devis-attachments » plutôt que « HTTP Request 3 ». Le jour où le workflow casse en production, un journal lisible vaut des heures de débogage. Activez l'exécution persistante pour pouvoir rejouer chaque exécution avec ses données exactes.",
        ],
        list: [
          "Déclencheur → normalisation → validation → sortie : un nœud = une responsabilité",
          "Échec rapide et explicite sur les données invalides (nœud IF + message d'erreur humain)",
          "Identifiants dans le gestionnaire de secrets de n8n, jamais en clair dans les nœuds",
          "Sous-workflow dès qu'un bloc dépasse cinq nœuds",
        ],
      },
      {
        heading: "11h–13h : brancher Claude Code pour la logique qui dépasse les nœuds",
        paragraphs: [
          "Certaines logiques ne tiennent pas dans un nœud visuel : scoring d'intention, comparaison sémantique, génération d'un résumé structuré. Deux options : un nœud IA de n8n (rapide) ou un petit service appelé par HTTP. Quand la logique doit être testée et versionnée comme du code, nous passons par Claude Code.",
          "Le duo gagnant : décrire le contrat d'entrée/sortie du service dans un fichier CLAUDE.md du dépôt, laisser Claude Code générer le handler TypeScript avec ses tests, puis l'exposer derrière un endpoint appelé par le nœud HTTP de n8n. Vous gardez le meilleur des deux mondes : la visibilité de n8n pour l'orchestration, la testabilité du code pour la logique métier.",
        ],
        list: [
          "CLAUDE.md = contrat : schémas d'entrée/sortie, limites, cas d'erreur attendus",
          "Un test par cas limite du contrat, pas un test par ligne de code",
          "Le service répond toujours avec un code d'erreur explicite — n8n déclenchera l'alerte",
          "Prompts versionnés dans le dépôt : chaque changement passe par une revue",
        ],
      },
      {
        heading: "14h–15h : gestion d'erreurs — la moitié de la valeur du workflow",
        paragraphs: [
          "Un workflow sans gestion d'erreur est une bombe à retardement. Pour chaque nœud critique, décidez : réessayer (erreur réseau), alerter (donnée invalide), ou suspendre pour validation humaine (décision sensible). Chez Webgiverse, chaque workflow client embarque une alerte WhatsApp ou email avec le contexte de l'échec : quel exécution, quel nœud, quelles données, quoi faire.",
          "La règle d'or : jamais de silence. Si le workflow échoue et que personne n'est alerté, vous avez perdu la confiance de l'équipe — et une équipe qui ne fait pas confiance à l'automatisation retourne au manuel en une semaine.",
        ],
        list: [
          "Retry automatique avec backoff sur les erreurs transitoires (3 tentatives)",
          "Alerte humaine sur toute erreur non transitoire, avec données et lien de reprise",
          "Séquence de validation humaine pour les actions irréversibles",
          "Procédure de reprise manuelle écrite dans un document à côté du workflow",
        ],
      },
      {
        heading: "15h–16h : mesurer avant de considérer le travail terminé",
        paragraphs: [
          "Une automatisation sans mesure est une croyance. Le temps gagné se mesure simplement : nombre d'exécutions réussies par semaine, temps humain qui aurait été nécessaire (échantillonné avant le projet), temps de supervision réel. Ces trois chiffres, tracés depuis la première semaine, justifient l'investissement ou signalent qu'il faut revoir le périmètre.",
          "Ajoutez un nœud final qui écrit chaque exécution réussie dans une table de métriques. Coût marginal quasi nul en exécution, valeur énorme au moment des arbitrages budgétaires.",
        ],
        list: [
          "Exécutions réussies / échouées par semaine (table de métriques ou tableau de bord n8n)",
          "Temps humain économisé : échantillon mesuré avant, extrapolé au volume réel",
          "Coût d'exécution mensuel (API + infrastructure) pour un calcul de retour honnête",
        ],
      },
      {
        heading: "16h–17h : mise en production et transfert",
        paragraphs: [
          "Environnements séparés : ce qui tourne à côté de vos vraies données doit être une copie activée par les vraies identifiants, avec un plafond d'exécutions la première semaine. Surveillez les échecs chaque matin pendant une semaine — c'est là que les cas limites oubliés se révèlent.",
          "Terminez par le transfert : un document d'une page (que fait le workflow, comment reprendre à la main, qui alerter) et une session de 30 minutes avec l'équipe qui supervisera. Une automatisation adoptée par l'équipe vaut dix automatisations techniques parfaites.",
        ],
        list: [
          "Plafond d'exécutions la première semaine + revue quotidienne des échecs",
          "Document de reprise d'une page, écrit pour l'équipe, pas pour le développeur",
          "Session de supervision de 30 minutes avant de considérer le projet livré",
        ],
      },
    ],
  },
  {
    slug: "second-cerveau-ia",
    title: "Playbook : construire un Second Cerveau IA en entreprise",
    description:
      "Comment transformer les documents éparpillés de votre organisation (Notion, Drive, emails, PDF) en une base de connaissances interrogeable, avec des réponses sourcées — et sans mettre vos données sensibles en danger.",
    readTime: "15 min",
    tag: "Assistant IA",
    level: "Tous profils — aucune compétence technique requise pour démarrer",
    sections: [
      {
        heading: "Pourquoi 90 % des « Second Cerveaux » d'entreprise échouent",
        paragraphs: [
          "Le problème n'est presque jamais technique : les pipelines RAG existent et fonctionnent. Il échoue parce qu'on y verse tout le contentieux documentaire de l'entreprise — versions contradictoires, documents obsolètes, fichiers sans titre — puis on s'étonne que l'assistant donne des réponses incohérentes.",
          "Un Second Cerveau utile commence par une règle de gouvernance simple : chaque document a un propriétaire, une date et un statut (à jour / archivé). L'IA ne corrige pas le désordre organisationnel, elle l'amplifie. Chez Webgiverse, nous ne branchons jamais un RAG avant d'avoir obtenu cette hygiène minimale sur le périmètre choisi.",
        ],
        list: [
          "Un périmètre de départ étroit : un service, un domaine, un type de documents",
          "Un propriétaire nommé par domaine de connaissance",
          "Un statut visible : les documents archivés sont exclus de l'index",
          "Une règle de nommage minimale : titre, date, version",
        ],
      },
      {
        heading: "Choisir le bon socle : vos données restent chez vous",
        paragraphs: [
          "Le cœur du système est un index de recherche sémantique : vos documents sont découpés en passages, convertis en vecteurs et stockés dans une base PostgreSQL (extension pgvector). La recherche trouve les passages pertinents, le modèle d'IA rédige une réponse à partir de ces passages uniquement — jamais à partir de ses connaissances générales.",
          "Ce choix d'architecture a deux conséquences décisives : vos documents restent dans votre base (aucun envoi complet à un fournisseur tiers) et chaque réponse peut citer ses sources. Sans citations, un assistant d'entreprise est un risque ; avec citations, c'est un outil vérifiable que les équipes apprennent à contrôler.",
        ],
        list: [
          "Stockage : PostgreSQL + pgvector, chez vous ou sur l'hébergement que vous choisissez",
          "Ingestion : Notion, Google Drive, SharePoint, PDF via connecteurs paramétrés",
          "Génération : Claude ou GPT configurés en confidentialité maximale (zéro entraînement)",
          "Chaque réponse affiche le document, la page et le passage cité",
        ],
      },
      {
        heading: "Le protocole d'ingestion qui évite les réponses pourries",
        paragraphs: [
          "Un mauvais découpage produit des citations hors contexte. Nos réglages de départ : découpage par section de 300 à 800 caractères avec chevauchement, conservation du titre du document et de la section dans les métadonnées, ré-indexation automatique à chaque mise à jour du document. Les tableaux et les annexes sont traités à part — ce sont eux qui produisent les pires réponses quand on les découpe naïvement.",
          "Testez toujours l'ingestion avec dix questions que vos collaborateurs posent vraiment. Si une seule réponse cite un mauvais passage, corrigez le découpage avant d'élargir le périmètre — pas après le lancement officiel.",
        ],
        list: [
          "Découpage par sections avec chevauchement, métadonnées conservées",
          "Traitement spécifique des tableaux et annexes",
          "Ré-indexation automatique à chaque modification de document",
          "Jeu de dix questions réelles comme test d'acceptation de l'ingestion",
        ],
      },
      {
        heading: "Garde-fous : que l'assistant peut faire et ne pas faire",
        paragraphs: [
          "Écrivez le périmètre en une phrase que tout le monde peut réciter : « l'assistant répond uniquement à partir des documents indexés du périmètre X ; si le passage pertinent n'existe pas, il dit qu'il ne sait pas et propose l'escalade ». Cette phrase, traduite en garde-fous techniques, vaut mieux que vingt pages de charte.",
          "Ajoutez la barrière d'entrée : aucun contenu d'identification personnelle ne doit être collé dans les questions. Côté système, loggez les questions (jamais les réponses complètes) pour mesurer l'usage et repérer les demandes hors périmètre — c'est votre feuille de route d'extension.",
        ],
        list: [
          "Réponse uniquement à partir des sources indexées, citations obligatoires",
          "« Je ne sais pas » explicite + escalade humaine plutôt qu'une réponse inventée",
          "Journalisation des questions pour mesurer l'usage et le taux d'autonomie",
          "Revue mensuelle du périmètre avec le propriétaire de la connaissance",
        ],
      },
      {
        heading: "Adoption : la mesure qui compte vraiment",
        paragraphs: [
          "Deux chiffres résument la santé d'un Second Cerveau : le taux de réponse autonome (proportion de questions résolues sans escalade) et le temps de recherche économisé (mesuré par échantillonnage avant/après sur les mêmes types de questions). Notre étude de cas cabinet de conseil atteint 87 % d'autonomie et douze heures économisées par semaine — mais le chiffre qui a tout déclenché, c'est le premier : quand les équipes voient sept questions sur huit résolues, elles arrêtent de demander aux collègues et viennent à l'outil.",
          "Lancez avec un groupe pilote de dix personnes pendant trois semaines, publiez le taux d'autonomie chaque vendredi, et étendez le périmètre seulement quand le chiffre dépasse 70 %. L'adoption suit la fiabilité, jamais l'inverse.",
        ],
        list: [
          "Pilote de 10 personnes, 3 semaines, périmètre unique",
          "Taux d'autonomie publié chaque semaine",
          "Seuil d'extension : 70 % d'autonomie avant d'ajouter un nouveau domaine",
          "Rituels : 30 minutes de revue mensuelle avec les propriétaires de domaines",
        ],
      },
    ],
  },
  {
    slug: "checklist-owasp-ia",
    title: "Playbook : checklist sécurité OWASP pour applications IA et web",
    description:
      "Les 15 vérifications que nous passons sur chaque application avant sa mise en production — du contrôle d'accès (IDOR) aux garde-fous des intégrations d'IA — avec, pour chacune, comment la tester en quelques minutes.",
    readTime: "14 min",
    tag: "Sécurité",
    level: "Développeurs et responsables techniques",
    sections: [
      {
        heading: "Contrôle d'accès : la faille IDOR reste reine",
        paragraphs: [
          "La vulnérabilité la plus fréquente que nous détectons n'est ni exotique ni nouvelle : l'utilisateur A qui accède à la ressource de l'utilisateur B en modifiant un identifiant dans l'URL. Testez-la dès maintenant : ouvrez deux comptes, copiez l'identifiant d'une ressource du compte B dans une requête du compte A. Si le serveur répond 200, vous avez un IDOR.",
          "La correction est systématique : chaque requête qui lit ou modifie une ressource doit vérifier l'appartenance en base (filtre par propriétaire ou par organisation), jamais se fier à l'identifiant présent dans la requête. Faites-en une règle de revue de code : toute route qui manipule un identifiant sans filtre d'appartenance est bloquée.",
        ],
        list: [
          "Test IDOR : deux comptes, échange d'identifiants, réponse attendue = 404 ou 403",
          "Filtre d'appartenance systématique en base, jamais de confiance dans l'URL",
          "Règle de revue : route + identifiant sans filtre = blocage de la fusion",
          "Même logique pour les API partenaires : clé + périmètre explicite",
        ],
      },
      {
        heading: "Entrées et sorties : valider tout, faire confiance à rien",
        paragraphs: [
          "Toute donnée entrante — corps de requête, paramètre d'URL, en-tête, fichier — passe par une validation stricte de schéma (Zod, par exemple) qui rejette ce qui n'est pas attendu. Les requêtes SQL passent exclusivement par des requêtes paramétrées ou un ORM ; la concaténation de chaînes SQL est interdite par convention, contrôlée en revue.",
          "Côté IA, la validation des entrées devient encore plus critique : le contenu utilisateur ne doit jamais être concaténé dans un prompt système sans délimitation, et les sorties du modèle qui alimentent une action (JSON pour une API, commande, email) passent par une validation de schéma avant exécution. Une sortie malformée doit échouer proprement, pas déclencher une action imprévue.",
        ],
        list: [
          "Schéma de validation strict à chaque frontière d'entrée",
          "Requêtes paramétrées exclusivement (ou ORM), concaténation interdite",
          "Prompts : délimitation explicite du contenu utilisateur, jamais de concaténation naïve",
          "Sorties du modèle : validation de schéma avant toute action automatisée",
        ],
      },
      {
        heading: "Authentification et sessions : les détails qui font la différence",
        paragraphs: [
          "Mots de passe en bcrypt (10 rounds minimum) ou argon2, jamais en clair ni en MD5/SHA simple. Sessions signées dans un cookie httpOnly, sameSite strict ou lax selon le contexte, secure en production — et vérification à temps constant de la signature pour éviter les attaques temporelles. Les erreurs de connexion restent génériques (« email ou mot de passe incorrect ») pour ne pas révéler qu'un compte existe.",
          "Encadrez la force brute : limite de tentatives par IP et par compte (8 tentatives par 10 minutes est un bon point de départ), avec un délai croissant. Et prévoyez le chemin de comparaison de mot de passe factice pour les comptes inexistants — sinon le temps de réponse trahit leur existence.",
        ],
        list: [
          "bcrypt (≥ 10 rounds) ou argon2id pour les mots de passe",
          "Cookie de session httpOnly + secure + sameSite, signature HMAC vérifiée à temps constant",
          "Messages d'erreur génériques + temps de réponse égalisés",
          "Rate limiting par IP et par compte sur toutes les routes d'authentification",
        ],
      },
      {
        heading: "En-têtes de sécurité et transport : le bouclier gratuit",
        paragraphs: [
          "Cinq en-têtes à régler avant le jour J : Content-Security-Policy (bloque les scripts non autorisés, commencez en mode rapport puis resserrez), Strict-Transport-Security (force HTTPS), X-Content-Type-Options: nosniff, Referrer-Policy et X-Frame-Options ou frame-ancestors dans la CSP. Ils coûtent quelques lignes de configuration et neutralisent des classes entières d'attaques.",
          "Vérifiez ensuite la configuration TLS (test en ligne gratuit) et interdisez le contenu mixte. Un certificat qui expire en pleine nuit de lancement est une surprise classique : mettez le renouvellement automatique et une alerte 30 jours avant échéance.",
        ],
        list: [
          "CSP (mode rapport puis strict), HSTS, nosniff, Referrer-Policy, frame-ancestors",
          "TLS noté A en test public, renouvellement automatique, alerte avant échéance",
          "Interdiction du contenu mixte (aucun appel HTTP depuis une page HTTPS)",
        ],
      },
      {
        heading: "Dépendances, secrets et données : la chaîne d'approvisionnement",
        paragraphs: [
          "Chaque dépendance est une porte d'entrée potentielle : audit automatisé à chaque installation (npm audit, Snyk ou équivalent), revue humaine pour toute nouvelle dépendance majeure, et mise à jour mensuelle planifiée plutôt que sauvage. Les secrets (clés d'API, URI de base de données) vivent dans un gestionnaire d'environnement — jamais dans le dépôt Git, jamais dans un message, jamais dans le code client.",
          "Pour les applications IA, ajoutez la chaîne de données : quelles données sont envoyées aux API de modèles, avec quels réglages de confidentialité (zéro entraînement), avec quelle rétention côté fournisseur, et où sont stockés les vecteurs et les journaux. Cette cartographie doit tenir sur une page et être revue à chaque nouveau fournisseur — c'est aussi ce que vos clients vous demanderont.",
        ],
        list: [
          "Audit des dépendances automatisé à chaque installation + revue mensuelle",
          "Secrets uniquement en variables d'environnement gérées, jamais dans Git",
          "Cartographie d'une page : données → fournisseurs IA, confidentialité, rétention",
          "Réglages API de modèles : zéro entraînement, rétention minimale, région au choix",
        ],
      },
      {
        heading: "Le rituel : 30 minutes avant chaque mise en production",
        paragraphs: [
          "Faites de cette checklist un rituel, pas un document mort : 30 minutes avant chaque mise en production, un développeur passe les 15 points et signe. Deux de nos clients l'ont intégrée à leur template de demande de fusion — la checklist est cochée dans la description de la demande, visible de tous.",
          "Et pour ancrer la culture, rien ne vaut la pratique : notre plateforme FailleLab propose 30 challenges OWASP progressifs où vos développeurs exploitent les failles puis les corrigent, guidés pas à pas. On ne protège pas bien ce qu'on n'a jamais attaqué soi-même.",
        ],
        list: [
          "Checklist signée de 30 minutes avant chaque mise en production",
          "Intégrée au template de demande de fusion, visible de l'équipe",
          "Entraînement régulier sur challenges pratiques (FailleLab : 30 challenges OWASP)",
        ],
      },
    ],
  },
];
