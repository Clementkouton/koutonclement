import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const demoPassword = await bcrypt.hash("Demo1234!", 10);
  const adminPassword = await bcrypt.hash("Admin1234!", 10);

  const clientUser = await prisma.user.upsert({
    where: { email: "client@webgiverse.com" },
    update: {},
    create: {
      name: "Awa Dossou",
      email: "client@webgiverse.com",
      passwordHash: demoPassword,
      role: "CLIENT",
      company: "StageTrack",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@webgiverse.com" },
    update: {},
    create: {
      name: "KOUTON Clement",
      email: "admin@webgiverse.com",
      passwordHash: adminPassword,
      role: "ADMIN",
      company: "Webgiverse",
    },
  });

  const existingProjects = await prisma.project.count({
    where: { userId: clientUser.id },
  });

  if (existingProjects === 0) {
    await prisma.project.createMany({
      data: [
        {
          title: "Plateforme StageTrack",
          description:
            "Plateforme de suivi des stages universitaires : depots de rapports, validations encadrants, generation PDF et tableau de bord administration.",
          status: "DEPLOYED",
          progress: 100,
          deliverables: [
            "Application Next.js deployee",
            "Portail client et suivi pedagogique",
            "Documentation technique complete",
            "Formation des equipes (2 sessions)",
            "Contrat de maintenance 12 mois",
          ],
          userId: clientUser.id,
        },
        {
          title: "Assistant WhatsApp - qualification des leads",
          description:
            "Agent conversationnel WhatsApp qui qualifie les prospects 24h/24, calcule un score d'intention et alimente automatiquement le CRM.",
          status: "IN_PROGRESS",
          progress: 65,
          deliverables: [
            "Flux de qualification n8n",
            "Integration WhatsApp Business API",
            "Scoring IA et synchronisation CRM",
            "Tableau de bord des conversations",
            "Rapport hebdomadaire automatise",
          ],
          userId: clientUser.id,
        },
        {
          title: "Audit de securite - API de facturation",
          description:
            "Audit OWASP complet de l'API : tests d'autorisation (IDOR), scan des dependances, revue du code et rapport priorise.",
          status: "AUDIT",
          progress: 20,
          deliverables: [
            "Cartographie des endpoints",
            "Rapport de vulnerabilites priorise",
            "Correctifs de securite",
            "Recommandations de durcissement",
          ],
          userId: clientUser.id,
        },
      ],
    });
  }

  const caseStudies = [
    {
      slug: "stagetrack",
      title: "StageTrack - plateforme de suivi des stages",
      clientName: "Institut universitaire",
      category: "EdTech / Plateforme SaaS",
      year: 2025,
      summary:
        "Plateforme complete de suivi des stages : 148 etudiants accompages, depots de rapports en ligne, validations par les encadrants et rapports PDF generes automatiquement pour l'administration.",
      metrics: { "Etudiants accompages": "148", "Rapports traites": "600+", "Taches manuelles en moins": "-70 %" },
      stack: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS"],
      liveUrl: null,
      featured: true,
    },
    {
      slug: "nexirole",
      title: "NexiRole - recrutement assiste par IA",
      clientName: "Cabinet RH",
      category: "RH / Recrutement",
      year: 2025,
      summary:
        "Plateforme de recrutement avec tri automatique des CV par IA, scoring de compatibilite poste-candidat et planification d'entretiens integree.",
      metrics: { "CV tries automatiquement": "2 500+", "Temps de tri economise": "-80 %" },
      stack: ["Next.js", "OpenAI", "PostgreSQL", "Prisma"],
      liveUrl: null,
      featured: true,
    },
    {
      slug: "ovyxora",
      title: "Ovyxora - gestion operationnelle SaaS",
      clientName: "PME multi-sites",
      category: "SaaS metier",
      year: 2024,
      summary:
        "Application de gestion operationnelle : tableaux de bord temps reel, roles et permissions granulaires (RBAC), rapports automatises et suivi multi-sites.",
      metrics: { Utilisateurs: "120", Disponibilite: "99,9 %" },
      stack: ["Next.js", "PostgreSQL", "Docker", "Tailwind CSS"],
      liveUrl: null,
      featured: true,
    },
    {
      slug: "faillelab",
      title: "FailleLab - entrainement a la securite web",
      clientName: "Projet interne Webgiverse",
      category: "Cybersecurite",
      year: 2024,
      summary:
        "Plateforme d'entrainement a la securite web : challenges OWASP progressifs, scoring des participants et correction guidee pas a pas.",
      metrics: { "Challenges disponibles": "30", "Couverture": "OWASP Top 10" },
      stack: ["Next.js", "Docker", "PostgreSQL"],
      liveUrl: null,
      featured: false,
    },
    {
      slug: "bot-whatsapp-leads",
      title: "Bot WhatsApp - qualification des leads",
      clientName: "Agence commerciale B2B",
      category: "Assistant IA / Automatisation",
      year: 2025,
      summary:
        "Assistant WhatsApp qui repond aux prospects 24h/24, pose les questions de qualification, calcule un score d'intention et pousse chaque lead dans le CRM avec un resume pour le commercial.",
      metrics: { "Leads traites par mois": "1 200", "Score de qualification": "94 %" },
      stack: ["n8n", "WhatsApp Business API", "OpenAI", "CRM"],
      liveUrl: null,
      featured: true,
    },
    {
      slug: "assistant-rag-documentaire",
      title: "Assistant RAG - base documentaire interne",
      clientName: "Cabinet de conseil",
      category: "Assistant IA / RAG",
      year: 2025,
      summary:
        "Assistant connecte a la base documentaire interne : reponses sourcees citees, recherche semantique et citations verifiables. 87 % des questions trouvees leur reponse sans intervention humaine.",
      metrics: { "Reponses autonomes": "87 %", "Temps de recherche en moins": "-60 %" },
      stack: ["Claude", "RAG", "pgvector", "Next.js"],
      liveUrl: null,
      featured: false,
    },
  ];

  for (const study of caseStudies) {
    await prisma.caseStudy.upsert({
      where: { slug: study.slug },
      update: {},
      create: study,
    });
  }

  const aiTools = [
    { name: "ChatGPT", category: "Assistants", description: "Assistant generaliste d'OpenAI pour redaction, analyse et brainstorming.", pricing: "Gratuit / Plus 20 $/mois", url: "https://chatgpt.com", tags: ["IA generative", "Redaction"] },
    { name: "Claude", category: "Assistants", description: "Assistant d'Anthropic, excellent pour les documents longs et le raisonnement structure.", pricing: "Gratuit / Pro 20 $/mois", url: "https://claude.ai", tags: ["IA generative", "Analyse"] },
    { name: "Perplexity", category: "Assistants", description: "Moteur de reponse IA avec sources citees, utile pour la veille.", pricing: "Gratuit / Pro 20 $/mois", url: "https://perplexity.ai", tags: ["Recherche", "Veille"] },
    { name: "n8n", category: "Automatisation", description: "Plateforme d'automatisation auto-hebergee avec noeuds IA et agents.", pricing: "Gratuit (self-hosted) / Cloud des 20 EUR/mois", url: "https://n8n.io", tags: ["Workflows", "Agents"] },
    { name: "Make", category: "Automatisation", description: "Automatisation visuelle no-code avec des milliers d'integrations.", pricing: "Gratuit / des 9 $/mois", url: "https://make.com", tags: ["No-code", "Integrations"] },
    { name: "Zapier", category: "Automatisation", description: "Le plus grand catalogue d'integrations pour connecter vos outils.", pricing: "Gratuit / des 19,99 $/mois", url: "https://zapier.com", tags: ["No-code", "Integrations"] },
    { name: "Claude Code", category: "Developpement", description: "Agent de code en ligne de commande d'Anthropic : refactoring, tests, documentation.", pricing: "Inclus dans les plans Claude payants", url: "https://claude.com/product/claude-code", tags: ["CLI", "Agents"] },
    { name: "GitHub Copilot", category: "Developpement", description: "Completion de code IA integree a VS Code et GitHub.", pricing: "des 10 $/mois", url: "https://github.com/features/copilot", tags: ["IDE", "Completion"] },
    { name: "Cursor", category: "Developpement", description: "Editeur de code IA avec chat base de code et edits multi-fichiers.", pricing: "Gratuit / Pro 20 $/mois", url: "https://cursor.com", tags: ["IDE", "Chat"] },
    { name: "Microsoft Copilot", category: "Productivite", description: "Copilote integre a Word, Excel, Outlook et Teams pour Microsoft 365.", pricing: "des 20 $/utilisateur/mois", url: "https://copilot.microsoft.com", tags: ["Bureautique", "M365"] },
    { name: "Notion AI", category: "Productivite", description: "Redaction, resumes et recherche integres a Notion.", pricing: "Add-on 10 $/membre/mois", url: "https://notion.so/product/ai", tags: ["Notes", "Wiki"] },
    { name: "Midjourney", category: "Creation", description: "Generation d'images de haute qualite pour supports marketing.", pricing: "des 10 $/mois", url: "https://midjourney.com", tags: ["Images", "Design"] },
  ];

  const toolCount = await prisma.aiTool.count();
  if (toolCount === 0) {
    await prisma.aiTool.createMany({ data: aiTools });
  }

  console.log("Seed termine :");
  console.log("- 2 utilisateurs (client@webgiverse.com / Demo1234! et admin@webgiverse.com / Admin1234!)");
  console.log("- 3 projets de demonstration");
  console.log("- " + caseStudies.length + " etudes de cas");
  console.log("- " + aiTools.length + " outils IA");
}

main()
  .catch((error) => {
    console.error("Erreur de seed :", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
