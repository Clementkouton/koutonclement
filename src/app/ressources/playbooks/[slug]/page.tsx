import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowLeft, IconArrowRight, IconClock, IconGauge } from "@tabler/icons-react";
import { playbooks } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { CtaCard } from "@/components/sections/CtaCard";

type PlaybookPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return playbooks.map((playbook) => ({ slug: playbook.slug }));
}

export async function generateMetadata({ params }: PlaybookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const playbook = playbooks.find((item) => item.slug === slug);
  if (!playbook) {
    return { title: "Playbook introuvable" };
  }
  return {
    title: playbook.title,
    description: playbook.description,
  };
}

export default async function PlaybookPage({ params }: PlaybookPageProps) {
  const { slug } = await params;
  const playbook = playbooks.find((item) => item.slug === slug);
  if (!playbook) {
    notFound();
  }

  const others = playbooks.filter((item) => item.slug !== playbook.slug);

  return (
    <>
      <PageHero
        eyebrow="Playbook"
        title={playbook.title}
        description={playbook.description}
        breadcrumb={[
          { label: "Ressources", href: "/ressources" },
          { label: playbook.tag, href: "/ressources#playbooks" },
        ]}
      />

      <section className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-5 sm:px-10 lg:px-16">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1.5 text-xs font-semibold text-foreground">
            <IconClock className="h-3.5 w-3.5 text-electric" />
            {playbook.readTime} de lecture
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-background px-3 py-1.5 text-xs font-semibold text-foreground">
            <IconGauge className="h-3.5 w-3.5 text-electric" />
            {playbook.level}
          </span>
          <span className="rounded-full bg-electric-soft px-3 py-1.5 text-xs font-semibold text-electric">
            {playbook.tag}
          </span>
        </div>
      </section>

      <article className="py-14 lg:py-16">
        <div className="mx-auto max-w-3xl px-6 sm:px-10 lg:px-16">
          {playbook.sections.map((section, index) => (
            <section key={section.heading} className={index > 0 ? "mt-12" : ""}>
              <h2 className="flex items-baseline gap-3 font-display text-2xl font-bold tracking-tight text-foreground">
                <span className="text-electric">{String(index + 1).padStart(2, "0")}</span>
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="mt-4 text-base leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
              {section.list ? (
                <ul className="mt-5 space-y-2.5 rounded-2xl border border-line bg-surface p-6">
                  {section.list.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <div className="mt-14 rounded-2xl bg-navy p-8 text-navy-foreground">
            <h2 className="font-display text-xl font-bold text-white">Passer de la lecture à l&apos;exécution</h2>
            <p className="mt-3 text-sm leading-relaxed text-navy-muted">
              Ce playbook décrit la méthode que nous appliquons chez nos clients — avec l&apos;accompagnement, les
              garde-fous et la mesure d&apos;impact en plus. Un audit de cadrage gratuit permet de l&apos;adapter à
              votre contexte en 45 minutes.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              Demander un audit gratuit
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 border-t border-line pt-8">
            <h2 className="font-display text-lg font-bold text-foreground">Autres playbooks</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {others.map((item) => (
                <Link
                  key={item.slug}
                  href={`/ressources/playbooks/${item.slug}`}
                  className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-electric"
                >
                  <span className="rounded-full bg-electric-soft px-2.5 py-1 text-[11px] font-semibold text-electric">
                    {item.tag}
                  </span>
                  <h3 className="mt-3 font-display text-sm font-bold leading-snug text-foreground">{item.title}</h3>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-electric">
                    Lire en ligne
                    <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
            <Link
              href="/ressources"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-foreground"
            >
              <IconArrowLeft className="h-4 w-4" />
              Toutes les ressources
            </Link>
          </div>
        </div>
      </article>

      <CtaCard />
    </>
  );
}
