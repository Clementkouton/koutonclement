import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IconCircleCheck, IconShieldLock, IconTrendingUp, IconQuote } from "@tabler/icons-react";
import { getSession } from "@/lib/auth";
import { AppSignIn } from "@/components/auth/AppSignIn";
import { WebgiverseLogo } from "@/components/WebgiverseLogo";

export const metadata: Metadata = {
  title: "Connexion — Espace Client",
  description: "Connectez-vous à votre Espace Client Webgiverse pour suivre l'avancement de vos projets.",
  robots: { index: false, follow: false },
};

const benefits = [
  {
    icon: IconTrendingUp,
    title: "Avancement en temps réel",
    detail: "Progression hebdomadaire, jalons et démonstrations à chaque itération.",
  },
  {
    icon: IconCircleCheck,
    title: "Agents supervisés",
    detail: "Exécutions des agents IA et n8n, avec validation en un clic quand c'est nécessaire.",
  },
  {
    icon: IconShieldLock,
    title: "Livrables et factures centralisés",
    detail: "Documents, accès au code, factures et crédit d'accompagnement au même endroit.",
  },
];

export default async function ConnexionPage() {
  const session = await getSession();
  if (session) {
    redirect("/espace-client/dashboard");
  }

  return (
    <section className="py-12 lg:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:px-16">
        {/* Panneau de marque — aplats navy, sans dégradé (règle projet) */}
        <div className="hidden flex-col justify-between rounded-3xl bg-navy-deep p-10 text-navy-foreground lg:flex">
          <div>
            <Link href="/" className="inline-flex" aria-label="Webgiverse — retour à l'accueil">
              <WebgiverseLogo size={38} withText />
            </Link>
            <h1 className="mt-10 font-display text-3xl font-bold leading-tight tracking-tight text-white">
              Votre projet, sous vos yeux, chaque semaine.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-navy-muted">
              L&apos;Espace Client Webgiverse est le tableau de bord de votre collaboration avec nous : avancement,
              exécutions d&apos;agents, livrables et échanges — tout au même endroit, sans aller-retour par email.
            </p>
            <ul className="mt-8 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-3.5">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-electric">
                    <benefit.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{benefit.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-navy-muted">{benefit.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <figure className="mt-10 rounded-2xl bg-surface p-6">
            <IconQuote className="h-5 w-5 text-electric" aria-hidden="true" />
            <blockquote className="mt-3 text-sm leading-relaxed text-white">
              « À chaque démo hebdomadaire, nous savions exactement où en était le projet. Livraison dans les temps,
              documentation impeccable. »
            </blockquote>
            <figcaption className="mt-3 text-xs text-navy-muted">
              S. Agbodjan — Directrice des opérations, Ovyxora
            </figcaption>
          </figure>
        </div>

        {/* Colonne formulaire */}
        <div className="mx-auto w-full max-w-md">
          <div className="rounded-3xl border border-line bg-surface p-7 sm:p-8">
            <div className="mb-7 flex justify-center lg:hidden">
              <WebgiverseLogo size={40} withText />
            </div>
            <div className="mb-7 hidden justify-center lg:flex">
              <WebgiverseLogo size={34} withText />
            </div>
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">Bienvenue</h2>
              <p className="mt-1.5 text-sm text-muted">Connectez-vous pour accéder à votre Espace Client.</p>
            </div>
            <div className="mt-7">
              <AppSignIn />
            </div>
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
            <IconShieldLock className="h-3.5 w-3.5" />
            Connexion chiffrée, sessions signées HMAC, 8 tentatives maximum par 10 minutes.
          </p>
        </div>
      </div>
    </section>
  );
}
