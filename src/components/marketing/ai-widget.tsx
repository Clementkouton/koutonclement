"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconRobot,
  IconX,
  IconSend,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import { OWNER } from "@/lib/content";

interface ChatMessage {
  from: "bot" | "user";
  text: string;
}

const QUICK_REPLIES = [
  "Quels sont vos services ?",
  "Combien coûte un pack ?",
  "Quels sont vos délais ?",
  "Comment vous contacter ?",
];

const ANSWERS: { keywords: string[]; reply: string }[] = [
  {
    keywords: ["service", "propose", "offre", "fait", "faites"],
    reply:
      "Je propose 4 pôles : (1) Automatisation IA & Workflows (n8n, Make), (2) Assistants Virtuels WhatsApp/Web/RAG, (3) Développement SaaS Full-Stack (Next.js + PostgreSQL), (4) Design UI/UX & Identité. Tout est détaillé sur la page Services & Tarifs !",
  },
  {
    keywords: ["prix", "coût", "cout", "tarif", "combien", "pack", "budget", "fcfa"],
    reply:
      "Trois packs : Assistant IA Starter à 150 000 FCFA ($250), Automatisation & Croissance à 350 000 FCFA ($590), et Architecture SaaS sur mesure dès 750 000 FCFA ($1 250). Paiement FCFA/USD/EUR via Chariow ou KKiaPay. Détails sur /services !",
  },
  {
    keywords: ["délai", "delai", "temps", "rapide", "semaine", "livraison"],
    reply:
      "Assistant IA Starter : 5-10 jours ouvrés. Pack Automatisation : 2-4 semaines. SaaS sur mesure : 6-12 semaines avec livraisons hebdomadaires visibles dans votre espace client.",
  },
  {
    keywords: ["contact", "appel", "rendez-vous", "rdv", "whatsapp", "joindre", "email"],
    reply:
      `Le plus rapide : WhatsApp direct ou le formulaire de la page Contact (réponse sous 24h ouvrées). Vous pouvez aussi réserver un appel de 30 minutes — c'est gratuit et sans engagement.`,
  },
  {
    keywords: ["ia", "automatisation", "workflow", "n8n", "bot", "chatbot"],
    reply:
      "Oui, c'est mon cœur de métier ! Je construis des workflows n8n/Make, des bots WhatsApp et des assistants RAG branchés sur vos documents. Vous pouvez voir des réalisations concrètes sur la page Projets.",
  },
  {
    keywords: ["saas", "application", "site", "développer", "developper", "plateforme"],
    reply:
      "Je développe des plateformes complètes en Next.js + PostgreSQL (Neon) : authentification, paiements (Chariow/KKiaPay), portail client, administration. Des exemples ? Page Projets — StageTrack, NexiRole, Ovyxora…",
  },
];

function getBotReply(input: string): string {
  const lower = input.toLowerCase();
  for (const entry of ANSWERS) {
    if (entry.keywords.some((k) => lower.includes(k))) return entry.reply;
  }
  return "Bonne question ! Pour une réponse précise à votre besoin, le plus efficace est un appel de 30 minutes avec Clément (gratuit) ou un message via la page Contact — réponse garantie sous 24h ouvrées. En attendant, les pages Services et Projets donnent déjà beaucoup d'exemples concrets.";
}

export function AiWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "bot",
      text: "Bonjour ! Je suis l'assistant virtuel de Clément Labs. Posez-moi vos questions sur les services, les tarifs ou les délais — ou écrivez directement à Clément.",
    },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }]);
    setInput("");
    setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: getBotReply(clean) }]);
    }, 550);
  };

  return (
    <>
      {/* Bouton flottant */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-flame to-honey text-night shadow-xl shadow-flame/30"
        aria-label="Assistant IA"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {open ? <IconX size={24} stroke={2.2} /> : <IconRobot size={26} stroke={1.8} />}
          </motion.span>
        </AnimatePresence>
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-green-400 pulse-dot" />
        )}
      </motion.button>

      {/* Panneau de chat */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed bottom-24 right-5 z-[60] flex max-h-[70vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-black/60"
          >
            {/* En-tête */}
            <div className="flex items-center gap-3 border-b border-line bg-gradient-to-r from-flame/15 to-transparent px-4 py-3.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-flame to-honey text-night">
                <IconRobot size={20} stroke={1.8} />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-paper">Assistant Clément Labs</p>
                <p className="flex items-center gap-1.5 text-xs text-mist">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 pulse-dot" />
                  Répond en quelques secondes
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.from === "user"
                        ? "rounded-br-sm bg-flame/15 text-paper border border-flame/25"
                        : "rounded-bl-sm bg-panel-2 text-mist border border-line"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Réponses rapides */}
            {messages.length <= 2 && (
              <div className="flex flex-wrap gap-2 px-4 pb-2">
                {QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rounded-full border border-line bg-panel-2 px-3 py-1.5 text-xs text-mist transition-colors hover:border-flame/50 hover:text-flame"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Actions bas */}
            <div className="flex items-center gap-2 border-t border-line px-3 py-2.5">
              <a
                href={OWNER.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-green-400 transition-colors hover:border-green-400/50"
                aria-label="WhatsApp direct"
              >
                <IconBrandWhatsapp size={18} stroke={1.8} />
              </a>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                placeholder="Votre question…"
                className="h-9 flex-1 rounded-lg border border-line bg-night px-3 text-sm text-paper placeholder:text-mist/60 focus:outline-none focus:border-flame/60"
              />
              <button
                onClick={() => send(input)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-flame to-honey text-night"
                aria-label="Envoyer"
              >
                <IconSend size={17} stroke={2} />
              </button>
            </div>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="border-t border-line px-4 py-2 text-center text-xs text-mist hover:text-flame"
            >
              Besoin d'une vraie réponse ? Écrire à Clément →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
