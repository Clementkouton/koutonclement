import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { portalDemo } from "@/content/portal";
import { SettingsPortal } from "@/components/portal/SettingsPortal";
import { IconShieldLock, IconUser, IconBuildingSkyscraper, IconMail } from "@tabler/icons-react";

export const metadata: Metadata = {
  title: "Paramètres — Espace Client",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PortalSettingsPage() {
  const session = await getSession();

  let user: { name: string; email: string; role: string; company: string | null; createdAt: Date } | null = null;
  try {
    user = session
      ? await prisma.user.findUnique({
          where: { id: session.userId },
          select: { name: true, email: true, role: true, company: true, createdAt: true },
        })
      : null;
  } catch {
    user = null;
  }

  const name = user?.name ?? portalDemo.user.name;
  const email = user?.email ?? session?.email ?? "client@webgiverse.com";
  const company = user?.company ?? portalDemo.user.company;
  const role = user?.role ?? session?.role ?? "CLIENT";
  const memberSince = user?.createdAt
    ? user.createdAt.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
    : "décembre 2026";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Paramètres</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">Compte et sécurité</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Informations de votre compte client. Pour toute modification (email, collaborateurs, permissions), contactez
          votre chef de projet — les changements sont tracés pour la piste d&apos;audit.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-background p-6">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
            <IconUser className="h-5 w-5 text-electric" />
            Profil
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Nom</dt>
              <dd className="font-semibold text-foreground">{name}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Email</dt>
              <dd className="flex items-center gap-1.5 font-semibold text-foreground">
                <IconMail className="h-4 w-4 text-muted" />
                {email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Organisation</dt>
              <dd className="flex items-center gap-1.5 font-semibold text-foreground">
                <IconBuildingSkyscraper className="h-4 w-4 text-muted" />
                {company ?? "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Rôle</dt>
              <dd className="rounded-full bg-electric-soft px-2.5 py-0.5 text-xs font-bold text-electric">{role}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Client depuis</dt>
              <dd className="font-semibold text-foreground">{memberSince}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-line bg-background p-6">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
            <IconShieldLock className="h-5 w-5 text-electric" />
            Sécurité de la session
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
              Session signée HMAC-SHA256, cookie httpOnly — impossible à lire depuis le navigateur par un script.
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
              Durée : 7 jours par défaut, 30 jours si « Se souvenir de moi » est coché à la connexion.
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
              Protection anti-force-brute : 8 tentatives maximum par 10 minutes et par adresse IP.
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
              Mot de passe stocké en bcrypt (10 rounds) — jamais en clair, jamais journalisé.
            </li>
          </ul>
          <a
            href="/espace-client/connexion"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-electric hover:text-electric"
          >
            Changer de session
          </a>
        </div>
      </div>

      {/* Profil éditable, clé webhook et préférences de notification */}
      <SettingsPortal
        defaultName={name}
        defaultCompany={company ?? ""}
        defaultEmail={email}
      />

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-base font-bold text-foreground">Préférences d&apos;affichage</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Le thème clair ou sombre se choisit avec le bouton lune / soleil dans la barre supérieure ; votre choix est
          mémorisé sur cet appareil même après déconnexion. Les graphiques du portail s&apos;adaptent automatiquement
          aux deux thèmes.
        </p>
      </div>
    </div>
  );
}
