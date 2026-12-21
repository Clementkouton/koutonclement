import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconArrowUpRight,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconExternalLink,
  IconShieldCheck,
} from "@tabler/icons-react";
import { PROJECTS, SERVICE_POLES, type ProjectCase } from "@/lib/content";
import { ServiceActions } from "@/components/marketing/service-actions";
import { ServiceExamplesGrid } from "@/components/marketing/examples-grid";
import { Reveal } from "@/components/marketing/reveal";
import { getSessionPayload } from "@/lib/auth";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL, SITE_NAME } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SERVICE_POLES.map((pole) => ({ slug: pole.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pole = SERVICE_POLES.find((p) => p.id === slug);
  if (!pole) return { title: "Service introuvable" };
  const description = `${pole.tagline}. ${pole.description.slice(0, 120)}…`;
  return {
    title: `${pole.title} — Service`,
    description,
    alternates: { canonical: `/services/${pole.id}` },
    openGraph: {
      title: `${pole.title} — Service | Clément Labs`,
      description,
      type: "website",
      url: `${SITE_URL}/services/${pole.id}`,
    },
    twitter: { card: "summary_large_image", title: pole.title, description },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const pole = SERVICE_POLES.find((p) => p.id === slug);
  if (!pole) notFound();

  const session = await getSessionPayload();
  // Plateformes en production liées : chaque carte renvoie vers la fiche
  // /projects/[slug] ou l'URL live — JAMAIS vers un dépôt GitHub.
  const platforms = pole.platformSlugs
    .map((s) => PROJECTS.find((p) => p.slug === s))
    .filter((p): p is ProjectCase => Boolean(p));

  return (
    <article className="pt-32 pb-24">
      {/* Données structurées — Service (skill seo-google) */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: pole.title,
          serviceType: pole.tagline,
          description: pole.description,
          url: `${SITE_URL}/services/${pole.id}`,
          provider: { "@type": "Organization", name: SITE_NAME },
          areaServed: ["BJ", "FR", "CI", "SN"],
        }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ---------- Fil d'Ariane : Accueil > Services > [Nom du Service] ---------- */}
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-sm text-mist">
          <Link href="/" className="transition-colors hover:text-flame">
            Accueil
          </Link>
          <IconChevronRight size={14} stroke={2} className="text-mist/60" />
          <Link href="/services" className="transition-colors hover:text-flame">
            Services
          </Link>
          <IconChevronRight size={14} stroke={2} className="text-mist/60" />
          <span aria-current="page" className="font-semibold text-paper">
            {pole.title}
          </span>
        </nav>

        {/* ---------- En-tête & valeur ajoutée ---------- */}
        <Reveal className="mt-8">
          <div className="rounded-3xl border border-flame/25 bg-panel p-8 sm:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-medium text-mist">
                <IconClock size={13} stroke={1.8} className="text-flame" />
                Livraison : {pole.deliveryTime}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-flame/30 bg-flame/10 px-3.5 py-1.5 text-xs font-semibold text-flame">
                <IconShieldCheck size={13} stroke={1.8} />
                {pole.price.amountLabel}
              </span>
            </div>

            <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-paper sm:text-4xl lg:text-5xl">
              {pole.title}
            </h1>
            <p className="mt-3 text-lg font-medium text-honey">{pole.tagline}</p>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-mist">{pole.description}</p>

            {/* Badge des technologies clés */}
            <div className="mt-6 flex flex-wrap gap-2">
              {pole.tools.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-line bg-panel px-3 py-1.5 text-xs font-medium text-paper"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-8">
              <ServiceActions
                serviceTitle={pole.title}
                serviceId={pole.id}
                planKey={pole.price.planKey}
                amountLabel={pole.price.amountLabel}
                signedIn={Boolean(session)}
              />
            </div>
            <p className="mt-4 max-w-2xl text-xs leading-relaxed text-mist">
              {pole.price.kind === "devis"
                ? "Réponse garantie sous 24h ouvrées — devis détaillé après un appel de cadrage de 30 minutes."
                : "Paiement sécurisé via SasPay — Mobile Money (MTN, Moov, Celtiis), carte bancaire ou crypto. Facture automatiquement disponible dans votre espace client."}
            </p>
          </div>
        </Reveal>

        {/* ---------- Livrables & étapes de mise en œuvre ---------- */}
        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-3xl border border-line bg-panel p-8">
              <h2 className="font-display text-xl font-bold text-paper">
                Ce que vous recevez concrètement
              </h2>
              <ul className="mt-6 space-y-3.5">
                {pole.deliverables.map((d) => (
                  <li key={d} className="flex gap-3 text-sm leading-relaxed text-paper/90">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-flame/15 text-flame">
                      <IconCheck size={14} stroke={2.4} />
                    </span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="h-full rounded-3xl border border-line bg-panel p-8">
              <h2 className="font-display text-xl font-bold text-paper">Étapes de mise en œuvre</h2>
              <ol className="mt-6 space-y-5">
                {pole.steps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-flame/10 font-mono text-xs font-bold text-flame border border-flame/30">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-paper">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-mist">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>

        {/* ---------- Grille interactive : sous-services & cas d'usage ---------- */}
        <Reveal className="mt-14">
          <div className="rounded-3xl border border-line bg-panel p-8 sm:p-10">
            <h2 className="font-display text-xl font-bold text-paper">
              Exemples de sous-services & cas d&apos;usage
            </h2>
            <p className="mt-2 text-sm text-mist">
              Cliquez sur une carte pour dérouler le détail — chaque exemple correspond à une
              mission déjà livrée ou en production.
            </p>
            <div className="mt-8">
              <ServiceExamplesGrid examples={pole.examples} />
            </div>
          </div>
        </Reveal>

        {/* ---------- Architecture & livrables techniques ---------- */}
        {pole.architecture && pole.architecture.length > 0 && (
          <Reveal className="mt-14">
            <div className="rounded-3xl border border-line bg-panel p-8 sm:p-10">
              <h2 className="font-display text-xl font-bold text-paper">
                Architecture &amp; livrables techniques
              </h2>
              <ul className="mt-6 grid gap-3.5 md:grid-cols-2">
                {pole.architecture.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-paper/90">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-flame/15 text-flame">
                      <IconCheck size={14} stroke={2.4} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}

        {/* ---------- Cas d&apos;usage sectoriels (Afrique &amp; International) ---------- */}
        {pole.sectorUseCases && pole.sectorUseCases.length > 0 && (
          <Reveal className="mt-14">
            <div className="rounded-3xl border border-line bg-panel p-8 sm:p-10">
              <h2 className="font-display text-xl font-bold text-paper">Cas d&apos;usage sectoriels</h2>
              <p className="mt-2 text-sm text-mist">
                Des missions éprouvées sur le terrain africain comme à l&apos;international.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {pole.sectorUseCases.map((useCase) => (
                  <div key={useCase.sector} className="rounded-2xl border border-line bg-night p-6">
                    <h3 className="font-display font-semibold text-paper">{useCase.sector}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-paper/90">
                      <span className="font-semibold text-flame">Afrique — </span>
                      {useCase.africa}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-mist">
                      <span className="font-semibold text-paper">International — </span>
                      {useCase.international}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {/* ---------- Garanties Clément Labs ---------- */}
        {pole.guarantees && pole.guarantees.length > 0 && (
          <Reveal className="mt-14">
            <div className="rounded-3xl border border-flame/30 bg-flame/5 p-8 sm:p-10">
              <h2 className="font-display text-xl font-bold text-paper">Garanties Clément Labs</h2>
              <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
                {pole.guarantees.map((guarantee) => (
                  <li key={guarantee} className="flex gap-3 text-sm leading-relaxed text-paper/90">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-flame/20 text-flame">
                      <IconCheck size={14} stroke={2.4} />
                    </span>
                    {guarantee}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}

        {/* ---------- Plateformes en production liées ---------- */}
        <Reveal className="mt-14">
          <div>
            <h2 className="font-display text-xl font-bold text-paper">Plateformes liées</h2>
            <p className="mt-2 text-sm text-mist">
              Chaque plateforme ci-dessous est déployée et accessible en production — ouvrez la
              fiche détaillée ou testez-la directement en ligne. Aucun dépôt de code source
              n&apos;est exposé.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {platforms.map((project) => (
                <div
                  key={project.slug}
                  className="glow-card group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-panel p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-line bg-night px-3 py-1 text-xs text-mist">
                      {project.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-mist">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                      {project.status}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-paper transition-colors group-hover:text-flame">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-honey/90">{project.tagline}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-flame transition-colors hover:text-honey"
                    >
                      Lire l&apos;étude de cas
                      <IconArrowUpRight
                        size={15}
                        stroke={2}
                        className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-paper transition-colors hover:text-flame"
                    >
                      Visiter la plateforme
                      <IconExternalLink size={14} stroke={2} className="text-mist" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* ---------- FAQ dédiée au service ---------- */}
        <Reveal className="mt-14">
          <div className="rounded-3xl border border-line bg-panel p-8 sm:p-10">
            <h2 className="font-display text-xl font-bold text-paper">
              Questions fréquentes — {pole.title}
            </h2>
            <p className="mt-2 text-sm text-mist">
              Les réponses concrètes aux questions que posent nos clients avant de démarrer.
            </p>
            <div className="mt-8 space-y-4">
              {pole.faq.map((item, i) => (
                <div key={item.q} className="rounded-2xl border border-line bg-night p-6">
                  <h3 className="flex items-start gap-3 font-display font-semibold text-paper">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-flame/30 bg-flame/15 font-mono text-[11px] font-bold text-flame">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.q}
                  </h3>
                  <p className="mt-3 pl-10 text-sm leading-relaxed text-mist">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* ---------- CTA final ---------- */}
        <Reveal className="mt-14">
          <div className="rounded-3xl border border-flame/25 bg-panel p-8 text-center sm:p-12">
            <h2 className="font-display text-2xl font-bold text-paper sm:text-3xl">
              Prêt à démarrer ce service&nbsp;?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-mist">
              {pole.price.kind === "devis"
                ? "Décrivez votre besoin : vous recevez un devis détaillé sous 24h ouvrées, gratuitement et sans engagement."
                : `${pole.price.amountLabel} — ${pole.price.note}. La première étape est planifiée dès la confirmation du paiement.`}
            </p>
            <div className="mt-8 flex justify-center">
              <ServiceActions
                serviceTitle={pole.title}
                serviceId={pole.id}
                planKey={pole.price.planKey}
                amountLabel={pole.price.amountLabel}
                signedIn={Boolean(session)}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </article>
  );
}
