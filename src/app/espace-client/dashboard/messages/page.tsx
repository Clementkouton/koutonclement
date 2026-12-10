import type { Metadata } from "next";
import { portalDemo } from "@/content/portal";
import { MessageThread } from "@/components/portal/MessageThread";

export const metadata: Metadata = {
  title: "Messagerie — Espace Client",
  robots: { index: false, follow: false },
};

export default function PortalMessagesPage() {
  const unread = portalDemo.messages.filter((message) => message.unread).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Messagerie &amp; support</p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
            Fil direct avec l&apos;équipe Webgiverse
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Tout ce qui sortirait d&apos;un fil email reste ici, tracé et rattaché au projet : ordres du jour des démos,
            propositions chiffrées, notifications d&apos;agents.{" "}
            {unread > 0 ? `${unread} conversation(s) non lue(s).` : "Tout est lu."}
          </p>
        </div>
      </div>

      <MessageThread
        conversations={portalDemo.messages.map((message) => ({
          id: message.id,
          from: message.from,
          subject: message.subject,
          at: message.at,
          unread: message.unread,
        }))}
        initialThread={portalDemo.thread}
      />

      <p className="rounded-2xl border border-line bg-surface p-5 text-sm leading-relaxed text-muted">
        <b className="text-foreground">Pourquoi une messagerie dédiée ?</b> Les décisions de projet doivent rester
        traçables : chaque message est rattaché à un projet et conservé pendant toute la durée du contrat, ce qui évite
        de chercher une décision dans une boîte mail personnelle. En mode démonstration, l&apos;équipe répond par un
        accusé automatique — en production, votre chef de projet reçoit une notification immédiate.
      </p>
    </div>
  );
}
