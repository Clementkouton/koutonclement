import type { Metadata } from "next";
import Link from "next/link";
import { IconBook, IconClock, IconLock, IconNotebook, IconTool, IconArrowRight } from "@tabler/icons-react";
import { aiTools, guides, playbooks } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { AiToolExplorer } from "@/components/sections/AiToolExplorer";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export const metadata: Metadata = {
  title: "Ressources",
  description:
    "Guides pratiques, annuaire de plus de 400 outils IA sélectionnés par Webgiverse et newsletter mensuelle pour rester à jour sur l'IA appliquée aux entreprises.",
};

export default function RessourcesPage() {
  return (
    <>
      <PageHero
        eyebrow="Ressources"
        title="Apprendre, choisir, avancer."
        description="Les guides que nous écrivons à partir de nos projets réels, l'annuaire des outils que nous utilisons chez nos clients, et une newsletter sans spam."
        primaryCta={{ label: "S'inscrire à la newsletter", href: "#newsletter" }}
        secondaryCta={{ label: "Poser une question", href: "/contact" }}
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-electric-soft text-electric">
              <IconBook className="h-5.5 w-5.5" />
            </span>
            <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Guides pratiques</h2>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Écrits à partir de nos projets clients réels. Chaque guide affiche déjà son plan détaillé — la rédaction
            est en cours et la newsletter les reçoit en avant-première dès leur publication.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => (
              <article key={guide.title} className="flex flex-col rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-electric-soft px-2.5 py-1 text-[11px] font-semibold text-electric">
                    {guide.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                    <IconClock className="h-3.5 w-3.5" />
                    {guide.readTime}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold leading-snug text-foreground">{guide.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{guide.description}</p>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-muted">Au programme</p>
                <ul className="mt-2 flex-1 space-y-1.5">
                  {guide.outline.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs leading-relaxed text-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-surface-alt px-3 py-1.5 text-[11px] font-semibold text-muted">
                  <IconLock className="h-3.5 w-3.5" />
                  Bientôt disponible
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-soft text-violet">
              <IconTool className="h-5.5 w-5.5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                Annuaire des outils IA
              </h2>
              <p className="mt-1 text-sm text-muted">
                Plus de 400 outils référencés par l&apos;agence — voici notre sélection de départ, testée en conditions réelles.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <AiToolExplorer />
          </div>
        </div>
      </section>

      {/* Playbooks complets, lisibles en ligne */}
      <section id="playbooks" className="scroll-mt-20 border-t border-line bg-surface py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-electric-soft text-electric">
              <IconNotebook className="h-5.5 w-5.5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Playbooks opérationnels</h2>
              <p className="mt-1 text-sm text-muted">
                Nos méthodes complètes, à lire en ligne et à appliquer dès aujourd&apos;hui — écrites depuis nos projets clients.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {playbooks.map((playbook) => (
              <Link
                key={playbook.slug}
                href={`/ressources/playbooks/${playbook.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-background p-6 transition-colors hover:border-electric"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-electric-soft px-2.5 py-1 text-[11px] font-semibold text-electric">
                    {playbook.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                    <IconClock className="h-3.5 w-3.5" />
                    {playbook.readTime}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold leading-snug text-foreground">{playbook.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{playbook.description}</p>
                <p className="mt-3 text-[11px] font-semibold text-muted">{playbook.level}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-electric">
                  Lire le playbook ({playbook.sections.length} étapes)
                  <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="newsletter" className="scroll-mt-20 border-t border-line bg-background py-16 lg:py-20">
        <div className="mx-auto max-w-3xl px-6 sm:px-10 lg:px-16">
          <div className="rounded-3xl bg-navy px-6 py-12 text-center sm:px-12">
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">
              Newsletter mensuelle
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              L&apos;IA appliquée, sans le bruit.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-navy-muted">
              Chaque mois : un guide pratique, un outil testé et approuvé, et une automatisation que vous pouvez
              reproduire. Pas de spam, désinscription en un clic.
            </p>
            <div className="mx-auto mt-7 max-w-md">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
