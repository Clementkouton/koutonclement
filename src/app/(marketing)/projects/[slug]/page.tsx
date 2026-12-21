import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconArrowLeft,
  IconArrowUpRight,
  IconTarget,
  IconLayout2,
  IconBolt,
  IconExternalLink,
} from "@tabler/icons-react";
import { PROJECTS, SERVICE_POLES, type ServicePole } from "@/lib/content";
import { Reveal } from "@/components/marketing/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Projet introuvable" };
  const description = project.summary.slice(0, 155);
  return {
    title: `${project.title} — Étude de cas`,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — Étude de cas | Clément Labs`,
      description,
      type: "article",
      url: `${SITE_URL}/projects/${project.slug}`,
    },
    twitter: { card: "summary_large_image", title: project.title, description },
  };
}

export default async function ProjectCasePage({ params }: Props) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();

  const others = PROJECTS.filter((p) => p.slug !== slug).slice(0, 3);
  // Services liés (navigation croisée projets ↔ services) — depuis serviceSlugs.
  const relatedServices = (project.serviceSlugs ?? [])
    .map((id) => SERVICE_POLES.find((pole) => pole.id === id))
    .filter((pole): pole is ServicePole => Boolean(pole));

  return (
    <article className="pt-32 pb-24">
      {/* Données structurées — SoftwareApplication (skill seo-google) */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: project.title,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          description: project.summary,
          url: `${SITE_URL}/projects/${project.slug}`,
          author: { "@type": "Person", name: "Clément Kouton" },
          publisher: { "@type": "Organization", name: SITE_NAME },
          featureList: project.stack,
        }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Retour */}
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-mist transition-colors hover:text-flame"
        >
          <IconArrowLeft size={16} stroke={2} />
          Tous les projets
        </Link>

        {/* En-tête */}
        <Reveal className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-flame/30 bg-flame/10 px-3.5 py-1.5 text-xs font-semibold text-flame">
              {project.year}
            </span>
            <span className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs text-mist">
              {project.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs text-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              {project.status}
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-paper sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-3 text-lg font-medium text-honey">{project.tagline}</p>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-mist">{project.summary}</p>

          {/* Stack */}
          <div className="mt-7 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-line bg-panel px-3 py-1.5 text-xs font-medium text-paper"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Métriques */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-line bg-panel px-5 py-4 text-center"
              >
                <p className="font-display text-2xl font-bold text-flame">{m.value}</p>
                <p className="mt-1 text-xs text-mist">{m.label}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Capture réelle de la plateforme en production */}
        {project.imageUrl && (
          <Reveal className="mt-12">
            <figure className="overflow-hidden rounded-3xl border border-line bg-panel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.imageUrl}
                alt={`Interface réelle de ${project.title} — plateforme en production`}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover object-top"
              />
              <figcaption className="border-t border-line bg-night/60 px-6 py-3 text-xs text-mist">
                Interface réelle de {project.title} — {project.status.toLowerCase()} sur{" "}
                {project.liveUrl.replace("https://", "")}
              </figcaption>
            </figure>
          </Reveal>
        )}


        {/* Corps : Problème / Architecture / Fonctionnalités */}
        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.15fr]">
          <Reveal>
            <div className="h-full rounded-3xl border border-line bg-panel p-8">
              <h2 className="flex items-center gap-3 font-display text-xl font-bold text-paper">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
                  <IconTarget size={20} stroke={1.7} />
                </span>
                Le problème
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-mist">{project.problem}</p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="h-full rounded-3xl border border-line bg-panel p-8">
              <h2 className="flex items-center gap-3 font-display text-xl font-bold text-paper">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame/10 border border-flame/30 text-flame">
                  <IconLayout2 size={20} stroke={1.7} />
                </span>
                Architecture technique
              </h2>
              <ul className="mt-5 space-y-4">
                {project.architecture.map((line, i) => (
                  <li key={i} className="flex gap-3.5 text-sm leading-relaxed text-mist">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-flame/10 font-mono text-[11px] font-bold text-flame">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Fonctionnalités clés */}
        <Reveal className="mt-10">
          <div className="rounded-3xl border border-line bg-panel p-8">
            <h2 className="flex items-center gap-3 font-display text-xl font-bold text-paper">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-honey/10 border border-honey/30 text-honey">
                <IconBolt size={20} stroke={1.7} />
              </span>
              Fonctionnalités clés
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {project.features.map((f) => (
                <div key={f.title} className="rounded-2xl border border-line bg-night p-5">
                  <h3 className="font-display font-semibold text-paper">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Services liés */}
        {relatedServices.length > 0 && (
          <Reveal className="mt-10">
            <div className="rounded-3xl border border-line bg-panel p-8">
              <h2 className="font-display text-xl font-bold text-paper">Services liés</h2>
              <p className="mt-2 text-sm text-mist">
                Ce projet a été conçu et livré via les services suivants — méthodologie,
                livrables et tarifs sur la page dédiée de chacun.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {relatedServices.map((service) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.id}`}
                    className="glow-card group rounded-2xl border border-line bg-night p-6 transition-colors hover:border-flame/50"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-honey">
                      {service.price.amountLabel}
                    </span>
                    <h3 className="mt-2 font-display font-bold text-paper transition-colors group-hover:text-flame">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-mist">{service.tagline}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-flame">
                      Consulter les détails
                      <IconArrowUpRight
                        size={13}
                        stroke={2}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {/* Accès à la plateforme en production */}
        <Reveal className="mt-10">
          <div className="rounded-3xl border border-flame/25 bg-panel p-8">
            <h2 className="font-display text-xl font-bold text-paper">Accéder à la plateforme</h2>
            <p className="mt-2 text-sm text-mist">
              Cette application est déployée et accessible en ligne — testez-la directement en
              production, sur vos cas d&apos;usage réels.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03]"
                >
                  {project.liveLabel ?? "Visiter la plateforme"}
                  <IconExternalLink size={16} stroke={2} />
                </a>
              ) : (
                <Link
                  href={`/contact?project=${project.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03]"
                >
                  Demander une démo privée
                  <IconArrowUpRight size={16} stroke={2} />
                </Link>
              )}
            </div>
          </div>
        </Reveal>

        {/* Autres projets */}
        <div className="mt-20">
          <h2 className="font-display text-2xl font-bold text-paper">Explorer d&apos;autres projets</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {others.map((other) => (
              <Link
                key={other.slug}
                href={`/projects/${other.slug}`}
                className="glow-card group rounded-2xl border border-line bg-panel p-6"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-honey">
                  {other.category}
                </span>
                <h3 className="mt-2 font-display font-bold text-paper transition-colors group-hover:text-flame">
                  {other.title}
                </h3>
                <p className="mt-1.5 text-xs text-mist">{other.tagline}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-flame">
                  Lire l&apos;étude de cas
                  <IconArrowUpRight size={13} stroke={2} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
