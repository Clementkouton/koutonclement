"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconChecks, IconFileText, IconSend } from "@tabler/icons-react";
import { SectionHeading } from "@/components/SectionHeading";

type ChatMessage = {
  author: string;
  role: string;
  kind: "user" | "agent" | "agent-card";
  text: string;
  card?: { title: string; lines: string[] };
};

const script: ChatMessage[] = [
  {
    author: "Awa",
    role: "Opérations",
    kind: "user",
    text: "On a reçu trois devis fournisseurs ce matin. Il faut les comparer à notre historique avant 18h.",
  },
  {
    author: "Agent Webgiverse",
    role: "@Webgiverse Agent",
    kind: "agent",
    text: "C'est noté. J'extrais les lignes des trois devis et je les compare à l'historique des 12 derniers mois.",
  },
  {
    author: "Agent Webgiverse",
    role: "@Webgiverse Agent",
    kind: "agent-card",
    text: "Comparaison en cours sur le devis fournisseur #0412 :",
    card: {
      title: "Devis fournisseur #0412",
      lines: [
        "Écart de prix vs historique : +8 %",
        "2 lignes incohérentes détectées sur le devis C",
        "Recommandation : négocier les lignes 4 et 7",
      ],
    },
  },
  {
    author: "Agent Webgiverse",
    role: "@Webgiverse Agent",
    kind: "agent",
    text: "Synthèse complète envoyée à Awa et Marc. En attente de votre validation pour envoyer la contre-offre.",
  },
  {
    author: "Marc",
    role: "Direction",
    kind: "user",
    text: "Bien joué. Approuve la contre-offre et programme la relance dans 5 jours.",
  },
];

export function TeamChatPreview() {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    function advance(count: number) {
      timer = setTimeout(() => {
        setVisibleCount(count);
        if (count < script.length) {
          advance(count + 1);
        } else {
          timer = setTimeout(() => {
            setVisibleCount(0);
            advance(1);
          }, 5000);
        }
      }, count === 1 ? 1200 : 2300);
    }

    advance(1);
    return () => clearTimeout(timer);
  }, []);

  const typing = visibleCount < script.length;
  const nextMessage = typing ? script[visibleCount] : null;

  return (
    <section className="border-b border-line bg-background py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
          <div className="rounded-2xl border border-line bg-surface shadow-sm">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="font-display text-sm font-bold text-foreground">Équipe Projet — Canal #opérations</p>
                <p className="text-xs text-muted">Awa, Marc et l&apos;agent collaborent au même endroit</p>
              </div>
              <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                Agent connecté
              </span>
            </div>

            <div className="flex h-[420px] flex-col gap-4 overflow-hidden px-5 py-5">
              {script.slice(0, visibleCount).map((message, index) => (
                <div key={index} className={`flex ${message.kind === "user" ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[85%] ${message.kind === "user" ? "" : "text-right"}`}>
                    <p className="mb-1 text-xs font-semibold text-muted">
                      {message.author} <span className="font-normal text-muted">· {message.role}</span>
                    </p>
                    <div
                      className={`inline-block rounded-2xl px-4 py-3 text-left text-sm leading-relaxed ${
                        message.kind === "user"
                          ? "rounded-tl-sm bg-surface-alt text-foreground"
                          : "rounded-tr-sm bg-[#1D4ED8] text-white"
                      }`}
                    >
                      {message.text}
                      {message.card ? (
                        <div className="mt-3 rounded-xl bg-background px-3.5 py-3 text-left">
                          <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                            <IconFileText className="h-3.5 w-3.5 text-violet" />
                            {message.card.title}
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {message.card.lines.map((line) => (
                              <li key={line} className="flex items-start gap-1.5 text-xs text-muted">
                                <IconChecks className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                                {line}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}

              {typing && nextMessage ? (
                <div className={nextMessage.kind === "user" ? "flex justify-start" : "flex justify-end"}>
                  <div className="inline-flex items-center gap-1.5 rounded-2xl bg-surface-alt px-4 py-3">
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted"></span>
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted"></span>
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted"></span>
                  </div>
                </div>
              ) : null}

              <div className="mt-auto flex items-center gap-3 rounded-full border border-line bg-background px-4 py-2.5">
                <span className="flex-1 text-sm text-muted">Écrivez à l&apos;agent comme à un collègue...</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                  <IconSend className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>

          <div>
            <SectionHeading
              align="left"
              eyebrow="Agent dans votre équipe"
              title="Un agent qui parle votre langue et exécute vos tâches."
              description="Dans votre canal d'équipe ou sur WhatsApp, l'agent Webgiverse reçoit vos demandes en langage naturel, exécute les étapes avec vos outils et rend compte avec des résultats chiffrés. Vous validez, il archive."
            />
            <ul className="mt-8 space-y-3.5">
              {[
                "Compris le contexte de votre entreprise depuis vos documents",
                "Connecté à vos outils : CRM, email, WhatsApp, fichiers",
                "Journal complet de chaque action, exportable à tout moment",
                "Escalade vers un humain dès qu'une demande sort du périmètre",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-muted">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet" aria-hidden="true"></span>
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href="/services/agence-agent-ia"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-electric transition-colors hover:text-electric-hover"
            >
              Découvrir les agents IA
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
