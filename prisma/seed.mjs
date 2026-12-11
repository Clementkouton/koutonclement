// ============================================================
// WEBGIVEVERSE — Seed : données de démonstration réalistes
// Comptes démo : admin@webgiverse.bj / client@webgiverse.bj (mot de passe : demo1234)
// Usage : npm run db:seed
// ============================================================
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const daysAgo = (d, h = 10, m = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  date.setHours(h, m, 0, 0);
  return date;
};

const isoWeekLabel = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `S${String(week).padStart(2, "0")}`;
};

const lastMondays = (count) => {
  const mondays = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7));
  for (let i = 0; i < count; i++) {
    mondays.unshift(new Date(cursor));
    cursor.setDate(cursor.getDate() - 7);
  }
  return mondays;
};

async function main() {
  console.log("Nettoyage des collections…");
  await prisma.weeklyStat.deleteMany();
  await prisma.aiActivity.deleteMany();
  await prisma.message.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.apiKey.deleteMany();
  await prisma.clientProject.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.quoteRequest.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 10);

  console.log("Création des comptes…");
  const admin = await prisma.user.create({
    data: {
      name: "Clément Kouton",
      email: "admin@webgiverse.bj",
      passwordHash,
      role: "ADMIN",
      company: "Webgiverse",
      phone: "+229 01 97 45 12 88",
      creditsTotal: 100000,
      creditsUsed: 12400,
    },
  });

  const client = await prisma.user.create({
    data: {
      name: "Aïcha Mensah",
      email: "client@webgiverse.bj",
      passwordHash,
      role: "CLIENT",
      company: "Bénin Retail Group",
      phone: "+229 01 95 33 21 74",
      planType: "AUTOMATION",
      planStatus: "active",
      planRenewsAt: daysAgo(-20, 9),
      creditsTotal: 10000,
      creditsUsed: 2400,
    },
  });

  console.log("Workflows…");
  const workflows = [
    { name: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Capture, scoring 0-100 et routage automatique des prospects entrants vers l'équipe commerciale.", status: "ACTIVE", runsThisMonth: 1284 },
    { name: "Assistant Web — Support client 24/7", channel: "Web", description: "Assistant RAG branché sur le catalogue produit, la FAQ et l'historique des commandes.", status: "ACTIVE", runsThisMonth: 861 },
    { name: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Relances post-achat, offres personnalisées et réactivation des clients inactifs.", status: "ACTIVE", runsThisMonth: 446 },
    { name: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "Mise à jour des deals, affectation des commerciaux et alertes de stagnation.", status: "MAINTENANCE", runsThisMonth: 132 },
    { name: "Rapport hebdomadaire direction", channel: "Email", description: "Consolidation des KPIs et envoi d'un résumé PDF chaque lundi à 7h00.", status: "PAUSED", runsThisMonth: 0 },
  ];
  for (const wf of workflows) {
    await prisma.workflow.create({ data: { ...wf, userId: client.id } });
  }

  console.log("Journal d'activité IA…");
  const activities = [
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 82/100, routé vers l'équipe B2B.", status: "SUCCESS", durationSec: 3, days: 21, h: 9 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Séquence de bienvenue envoyée à 34 nouveaux abonnés.", status: "SUCCESS", durationSec: 12, days: 21, h: 11 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Question résolue par l'assistant RAG — « frais de livraison Cotonou ».", status: "SUCCESS", durationSec: 3, days: 20, h: 14 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 64/100, ajouté à la séquence nurturing.", status: "SUCCESS", durationSec: 2, days: 20, h: 16 },
    { workflowName: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "Deal #3187 passé en phase « Proposition envoyée » automatiquement.", status: "SUCCESS", durationSec: 5, days: 19, h: 8 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Demande de retour produit enregistrée et escaladée au SAV humain.", status: "SUCCESS", durationSec: 4, days: 19, h: 13 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Échec d'appel API WhatsApp Business (rate limit) — reprise automatique en file d'attente.", status: "FAILED", durationSec: 8, days: 18, h: 10 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Relance panier abandonné envoyée à 21 clients via WhatsApp template.", status: "SUCCESS", durationSec: 6, days: 18, h: 15 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 91/100, rendez-vous proposé automatiquement.", status: "SUCCESS", durationSec: 3, days: 17, h: 9 },
    { workflowName: "Rapport hebdomadaire direction", channel: "Email", description: "Rapport hebdo consolidé et envoyé à 4 destinataires (PDF, 12 pages).", status: "SUCCESS", durationSec: 45, days: 16, h: 7 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "CV analysé sur NexiRole — 3 profils correspondants détectés pour le poste « Commercial ».", status: "SUCCESS", durationSec: 7, days: 16, h: 12 },
    { workflowName: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "Facture INV-2026-011 générée et envoyée par e-mail après signature du deal #3164.", status: "SUCCESS", durationSec: 9, days: 15, h: 11 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 47/100, marqué « à surveiller ».", status: "SUCCESS", durationSec: 2, days: 15, h: 14 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Résumé de conversation envoyé au client après session de support.", status: "SUCCESS", durationSec: 5, days: 14, h: 9 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Offre personnalisée « fidélité » déclenchée pour 58 clients inactifs 90 jours.", status: "SUCCESS", durationSec: 14, days: 14, h: 16 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 78/100, routé vers Équipe B2B.", status: "SUCCESS", durationSec: 3, days: 13, h: 10 },
    { workflowName: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "Timeout HubSpot (504) — tentative 2/3 programmée.", status: "FAILED", durationSec: 30, days: 12, h: 11 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Question résolue par l'assistant RAG — « horaires du magasin Fidjrossè ».", status: "SUCCESS", durationSec: 3, days: 12, h: 15 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 88/100, transfert commercial en < 1 min.", status: "SUCCESS", durationSec: 4, days: 11, h: 8 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Devis Q-1042 créé automatiquement depuis le formulaire du site et déposé dans le CRM.", status: "SUCCESS", durationSec: 11, days: 11, h: 13 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Assistant exécuté 96 fois ce jour — taux de résolution 87 %.", status: "SUCCESS", durationSec: 4, days: 10, h: 17 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 72/100, nurturing activé.", status: "SUCCESS", durationSec: 2, days: 10, h: 9 },
    { workflowName: "Rapport hebdomadaire direction", channel: "Email", description: "Rapport hebdo consolidé et envoyé à 4 destinataires (PDF, 14 pages).", status: "SUCCESS", durationSec: 47, days: 9, h: 7 },
    { workflowName: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "12 deals synchronisés — affectation automatique par zone géographique.", status: "SUCCESS", durationSec: 8, days: 9, h: 12 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 95/100, créneau d'appel réservé automatiquement.", status: "SUCCESS", durationSec: 5, days: 8, h: 10 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Question résolue par l'assistant RAG — « politique de retour 30 jours ».", status: "SUCCESS", durationSec: 3, days: 8, h: 14 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Relance automatique envoyée à 17 devis en attente depuis plus de 5 jours.", status: "SUCCESS", durationSec: 9, days: 7, h: 9 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 59/100, ajouté au publipostage hebdo.", status: "SUCCESS", durationSec: 2, days: 7, h: 11 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Analyse de sentiment négatif détectée — escalade prioritaire au support humain.", status: "SUCCESS", durationSec: 6, days: 6, h: 15 },
    { workflowName: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "Deal #3219 « Pharmacie du Plateau » créé depuis le formulaire site.", status: "SUCCESS", durationSec: 7, days: 6, h: 16 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 84/100, routé vers Équipe B2B.", status: "SUCCESS", durationSec: 3, days: 5, h: 8 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Enquête de satisfaction post-livraison envoyée à 63 clients.", status: "SUCCESS", durationSec: 10, days: 5, h: 12 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 77/100, devis indicative envoyé instantanément.", status: "SUCCESS", durationSec: 4, days: 4, h: 9 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Exécution en cours — indexation de 42 nouveaux produits dans la base vectorielle.", status: "RUNNING", durationSec: 0, days: 3, h: 17 },
    { workflowName: "Synchronisation CRM — Pipeline ventes", channel: "CRM", description: "Synchronisation incrémentale — 27 modifications importées depuis HubSpot.", status: "SUCCESS", durationSec: 12, days: 3, h: 8 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 90/100, SMS de confirmation envoyé.", status: "SUCCESS", durationSec: 5, days: 2, h: 10 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Question résolue par l'assistant RAG — « modes de paiement Mobile Money ».", status: "SUCCESS", durationSec: 3, days: 2, h: 13 },
    { workflowName: "Séquence e-mail — Nurturing clients", channel: "Email", description: "Facture générée et envoyée automatiquement pour la commande #48211.", status: "SUCCESS", durationSec: 8, days: 1, h: 9 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 69/100, convoqué pour rappel demain 10h.", status: "SUCCESS", durationSec: 3, days: 1, h: 11 },
    { workflowName: "Assistant Web — Support client 24/7", channel: "Web", description: "Traitement en cours — génération d'un récapitulatif mensuel pour le client.", status: "RUNNING", durationSec: 0, days: 0, h: 8 },
    { workflowName: "Bot WhatsApp — Qualification des leads", channel: "WhatsApp", description: "Lead qualifié via Bot WhatsApp — score 86/100, routé vers l'équipe B2B.", status: "SUCCESS", durationSec: 4, days: 0, h: 9 },
  ];
  for (const a of activities) {
    await prisma.aiActivity.create({
      data: { userId: client.id, workflowName: a.workflowName, channel: a.channel, description: a.description, status: a.status, durationSec: a.durationSec, createdAt: daysAgo(a.days, a.h) },
    });
  }

  console.log("Statistiques hebdomadaires…");
  const weeklyData = [
    { aiExecutions: 210, tasksSaved: 95 },
    { aiExecutions: 265, tasksSaved: 118 },
    { aiExecutions: 310, tasksSaved: 140 },
    { aiExecutions: 402, tasksSaved: 178 },
    { aiExecutions: 468, tasksSaved: 205 },
    { aiExecutions: 531, tasksSaved: 232 },
    { aiExecutions: 604, tasksSaved: 268 },
    { aiExecutions: 689, tasksSaved: 305 },
    { aiExecutions: 512, tasksSaved: 224 },
  ];
  const mondays = lastMondays(weeklyData.length);
  for (let i = 0; i < weeklyData.length; i++) {
    await prisma.weeklyStat.create({
      data: { userId: client.id, weekStart: mondays[i], label: isoWeekLabel(mondays[i]), ...weeklyData[i] },
    });
  }

  console.log("Factures…");
  await prisma.invoice.create({
    data: {
      userId: client.id, number: "INV-2026-005", title: "Setup initial — Pack Automatisation & Croissance",
      amount: 350000, currency: "FCFA", status: "PAID", dueDate: daysAgo(77), createdAt: daysAgo(80),
      notes: "Merci pour votre confiance. Paiement reçu via Mobile Money (SasPay).",
      items: [
        { label: "Audit & architecture des workflows", qty: 1, unitPrice: 90000 },
        { label: "Workflows n8n sur mesure", qty: 3, unitPrice: 60000 },
        { label: "Intégration WhatsApp Business API", qty: 1, unitPrice: 75000 },
        { label: "Déploiement + formation équipe", qty: 1, unitPrice: 65000 },
      ],
    },
  });
  await prisma.invoice.create({
    data: {
      userId: client.id, number: "INV-2026-009", title: "Recharge 5 000 crédits IA",
      amount: 45000, currency: "FCFA", status: "PAID", dueDate: daysAgo(39), createdAt: daysAgo(40),
      notes: "Crédits ajoutés instantanément après paiement SasPay.",
      items: [{ label: "Crédits API IA (Groq — Llama 3.3)", qty: 5000, unitPrice: 9 }],
    },
  });
  await prisma.invoice.create({
    data: {
      userId: client.id, number: "INV-2026-011", title: "Maintenance & évolution — Novembre 2026",
      amount: 35000, currency: "FCFA", status: "PAID", dueDate: daysAgo(6), createdAt: daysAgo(9),
      items: [{ label: "Maintenance mensuelle & support prioritaire", qty: 1, unitPrice: 35000 }],
    },
  });
  await prisma.invoice.create({
    data: {
      userId: client.id, number: "INV-2026-014", title: "Maintenance & évolution — Décembre 2026",
      amount: 85000, currency: "FCFA", status: "PENDING", dueDate: daysAgo(-10), createdAt: daysAgo(2),
      notes: "Paiable avant le 15 décembre 2026.",
      items: [
        { label: "Maintenance mensuelle & support prioritaire", qty: 1, unitPrice: 35000 },
        { label: "Heures de développement additionnelles", qty: 2, unitPrice: 25000 },
      ],
    },
  });

  console.log("Messagerie…");
  const messages = [
    { sender: "ADMIN", body: "Bonjour Madame Mensah ! Le workflow de relance WhatsApp v2 est déployé en production ce matin. Taux de réponse en hausse de 18 % dès le premier jour. 🚀", days: 11, h: 9, m: 12 },
    { sender: "CLIENT", body: "Excellente nouvelle ! Peut-on ajouter un message de remerciement personnalisé quand un lead est qualifié ?", days: 11, h: 11, m: 40 },
    { sender: "ADMIN", body: "Bien sûr, c'est prévu dans la version 2.1. Je pousse la mise à jour avant vendredi, avec un template personnalisé par segment de clientèle.", days: 11, h: 15, m: 5 },
    { sender: "CLIENT", body: "Parfait, tout fonctionne très bien. Le nouveau tableau de bord est vraiment clair, mon équipe l'utilise chaque matin.", days: 7, h: 10, m: 22 },
    { sender: "ADMIN", body: "Merci pour le retour ! Je prépare la facture de décembre — elle sera disponible dans l'onglet Factures d'ici demain. On garde un créneau d'appel cette semaine pour planifier la roadmap Q1 ?", days: 4, h: 8, m: 47 },
    { sender: "CLIENT", body: "Oui, jeudi 16h vous convient ? J'aimerais aussi discuter de l'automatisation des inventaires fournisseurs.", days: 2, h: 14, m: 31 },
  ];
  for (const msg of messages) {
    await prisma.message.create({
      data: { userId: client.id, sender: msg.sender, body: msg.body, read: msg.sender === "CLIENT" ? true : true, createdAt: daysAgo(msg.days, msg.h, msg.m) },
    });
  }

  console.log("Clés API & projets client…");
  await prisma.apiKey.create({
    data: { userId: client.id, name: "Clé production — App Webgiverse", key: "wg_live_9f2c81be4d7a3516e08b4c2d7f9a1e3c", createdAt: daysAgo(33), lastUsedAt: daysAgo(1, 18) },
  });
  await prisma.apiKey.create({
    data: { userId: client.id, name: "Webhook test — staging", key: "wg_test_4d81b0ce2f6a94c7e1d3b8a0f5c2e9d6", createdAt: daysAgo(15) },
  });

  const projects = [
    { name: "Assistant WhatsApp B2B — Phase 2", description: "Extension du bot : scoring avancé des leads, escalade humaine et analytics par campagne.", progress: 72, status: "IN_PROGRESS" },
    { name: "Base de connaissances RAG interne", description: "Ingestion des documents RH et du catalogue produit dans l'assistant Web.", progress: 35, status: "IN_PROGRESS" },
    { name: "Intégration CRM + facturation automatique", description: "Pipeline HubSpot finalisé : deals, devis et factures générés sans intervention humaine.", progress: 100, status: "DONE" },
    { name: "Automatisation des inventaires (Q1 2027)", description: "Synchronisation des stocks fournisseurs et alertes de rupture en temps réel.", progress: 0, status: "ON_HOLD" },
    // Webgiverse Tools et Webgiverse Drop : deux plateformes SaaS distinctes, deux projets séparés.
    { name: "Webgiverse Tools — annuaire outils & agents IA", description: "Mise en production de l'annuaire francophone (960+ outils, 900+ agents) : 14 catégories, bibliothèques de 3 000+ prompts et 220+ skills, assistant Groq intégré et abonnements Chariow.", progress: 88, status: "IN_PROGRESS" },
    { name: "Webgiverse Drop — extracteur média & suite Image", description: "Mise en production de l'extracteur multi-réseaux 4K sans filigrane (yt-dlp + ffmpeg) et de la suite de 13 outils d'édition d'images par lots (HTML5 Canvas), historique en base Neon.", progress: 100, status: "DONE" },
  ];
  for (const p of projects) {
    await prisma.clientProject.create({ data: { ...p, userId: client.id } });
  }

  console.log("Messages de contact & demandes de devis…");
  await prisma.contactMessage.create({
    data: { name: "Marc Adjovi", email: "marc@boutinbj.com", whatsapp: "+229 01 96 88 41 23", projectType: "Automatisation & IA", budget: "350 000 – 750 000 FCFA", message: "Bonjour, je dirige une PME de distribution à Cotonou et j'aimerais automatiser la prise de commandes via WhatsApp avec un suivi des stocks en temps réel. Quelles sont vos disponibilités ?", createdAt: daysAgo(3, 12) },
  });
  await prisma.contactMessage.create({
    data: { name: "Sophie Lankondo", email: "s.lankondo@ngosante.org", projectType: "Développement SaaS", budget: "À discuter", message: "Nous cherchons à digitaliser le suivi des patients dans 4 centres de santé. Une plateforme sur mesure avec rapports automatisés serait idéale.", read: true, createdAt: daysAgo(7, 16) },
  });
  await prisma.contactMessage.create({
    data: { name: "Rachelle Tossou", email: "rachelle.tossou@gmail.com", whatsapp: "+229 01 97 12 09 55", projectType: "Assistant Virtuel", budget: "< 150 000 FCFA", message: "Je reçois beaucoup de messages Instagram pour ma boutique. Un chatbot est-il possible sans compte WhatsApp Business API ?", createdAt: daysAgo(1, 17) },
  });
  await prisma.quoteRequest.create({
    data: { name: "Marc Adjovi", email: "marc@boutinbj.com", plan: "AUTOMATION", currency: "FCFA", message: "Nous voulons démarrer rapidement avec le pack automatisation.", createdAt: daysAgo(3, 13) },
  });
  await prisma.quoteRequest.create({
    data: { name: "Institut Africain d'Informatique", email: "contact@iai-ecole.bj", plan: "SAAS_ON_DEMAND", currency: "FCFA", message: "Plateforme de gestion des examens en ligne pour ~2 000 étudiants.", status: "CONTACTED", createdAt: daysAgo(12, 10) },
  });

  console.log("Seed terminé ✔");
  console.log(`  Admin  : admin@webgiverse.bj / demo1234`);
  console.log(`  Client : client@webgiverse.bj / demo1234`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
