import type { Metadata } from "next";
import Link from "next/link";
import {
  IconRobot,
  IconCode,
  IconPalette,
  IconSchool,
  IconMapPin,
  IconCalendarPlus,
  IconTargetArrow,
  IconClockPlay,
  IconShieldCheck,
} from "@tabler/icons-react";
import { ABOUT_TIMELINE, SKILLS, VALUES, OWNER } from "@/lib/content";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Clément Kouton — ingénieur génie logiciel, Master 2 GL à l'IFRI, diplômé de l'INSTI Lokossa, fondateur de l'agence IA Webgiverse (webgiverse.vercel.app). IA & automatisation, génie logiciel, design produit.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "À propos — Clément Kouton | Clément Labs",
    description:
      "Ingénieur génie logiciel (Master 2 GL à l'IFRI), fondateur de l'agence IA Webgiverse. IA & automatisation, génie logiciel, design produit.",
    type: "profile",
    url: `${SITE_URL}/about`,
  },
  twitter: {
    card: "summary_large_image",
    title: "À propos — Clément Kouton",
    description:
      "Ingénieur génie logiciel, fondateur de l'agence IA Webgiverse. IA & automatisation, SaaS, sécurité web.",
  },
};

/** Person — données structurées de la page À propos (skill seo-google). */
const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Clément Kouton",
  jobTitle: "Ingénieur Génie Logiciel",
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "IFRI — Université d'Abomey-Calavi (UAC)" },
    { "@type": "CollegeOrUniversity", name: "INSTI Lokossa (UNSTIM)" },
  ],
  worksFor: { "@type": "Organization", name: "Clément Labs" },
  description:
    "Ingénieur génie logiciel, fondateur de l'agence IA Webgiverse — automatisation IA, plateformes SaaS sur mesure, design produit.",
  url: `${SITE_URL}/about`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Abomey-Calavi / Lokossa",
    addressCountry: "BJ",
  },
};

const SKILL_ICONS = [IconRobot, IconCode, IconPalette];
const VALUE_ICONS = [IconShieldCheck, IconTargetArrow, IconClockPlay];

export default function AboutPage() {
  return (
    <div className="pt-32 pb-24">
      {/* Données structurées — Person (skill seo-google) */}
      <JsonLd data={PERSON_JSON_LD} />
      <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* ---------- Storytelling ---------- */}
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="À propos"
              title="L'ingénierie logicielle au service de votre croissance"
              description=""
            />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-mist">
              <p>
                Je suis <strong className="text-paper">Clément Kouton</strong>, ingénieur génie
                logiciel, actuellement en <strong className="text-paper">Master 2 Génie Logiciel
                à l&apos;IFRI</strong> (Institut de Formation et de Recherche en Informatique) et
                fondateur de{" "}
                <a
                  href="https://webgiverse.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-paper underline decoration-flame/50 underline-offset-4 transition-colors duration-200 hover:text-flame"
                >
                  l&apos;agence IA Webgiverse
                </a>
                .
              </p>
              <p>
                Ma conviction : la plupart des entreprises ne manquent pas de clients — elles
                perdent du temps sur des tâches qu&apos;une machine devrait faire. Mon métier est
                de concevoir les systèmes qui rendent ce temps à vos équipes : workflows
                d&apos;automatisation IA, assistants virtuels qui parlent avec vos clients, et
                plateformes SaaS qui échappent aux tableurs.
              </p>
              <p>
                Entre le Bénin (Abomey-Calavi / Lokossa) et le remote international, j&apos;ai
                accompagné des PME, des écoles et des entrepreneurs — toujours avec la même
                méthode d&apos;ingénieur : audit, architecture chiffrée, livraisons hebdomadaires,
                mesure du ROI.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact?intent=call"
                className="inline-flex items-center gap-2 rounded-full bg-flame px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-flame/25 transition-transform hover:scale-[1.03]"
              >
                <IconCalendarPlus size={16} stroke={2} />
                Travailler avec moi
              </Link>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-6 py-3 text-sm font-semibold text-paper transition-colors hover:border-flame/50 hover:text-flame"
              >
                Voir mes réalisations
              </Link>
            </div>
          </Reveal>

          {/* Carte profil */}
          <Reveal delay={0.15}>
            <div className="relative overflow-hidden rounded-3xl border border-line bg-panel p-8">
              <div className="absolute inset-0" />
              <div className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-flame font-display text-xl font-bold text-night shadow-lg shadow-flame/25">
                    {OWNER.initials}
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold text-paper">{OWNER.name}</p>
                    <p className="text-sm text-honey">{OWNER.subtitle}</p>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-night p-4">
                    <IconSchool size={20} stroke={1.7} className="mt-0.5 shrink-0 text-flame" />
                    <div>
                      <p className="text-sm font-semibold text-paper">Master 2 Génie Logiciel — IFRI</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-mist">
                        Institut de Formation et de Recherche en Informatique (UAC) — architecture
                        logicielle, qualité & scalabilité.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-night p-4">
                    <IconSchool size={20} stroke={1.7} className="mt-0.5 shrink-0 text-honey" />
                    <div>
                      <p className="text-sm font-semibold text-paper">Diplômé de l&apos;INSTI Lokossa</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-mist">
                        UNSTIM — fondations en développement logiciel, systèmes et réseaux.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-night p-4">
                    <IconMapPin size={20} stroke={1.7} className="mt-0.5 shrink-0 text-flame" />
                    <div>
                      <p className="text-sm font-semibold text-paper">{OWNER.location}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-mist">
                        Fuseau UTC+1 — créneaux flexibles Europe / Amérique du Nord / Afrique de
                        l&apos;Ouest.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-6">
                  {[
                    { value: "25+", label: "dépôts publics" },
                    { value: "5", label: "produits en production" },
                    { value: "24h", label: "délai de réponse" },
                  ].map((s) => (
                    <div key={s.label} className="text-center">
                      <p className="font-display text-xl font-bold text-flame">{s.value}</p>
                      <p className="mt-0.5 text-[11px] text-mist">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ---------- Parcours académique (timeline) ---------- */}
        <div className="mt-28">
          <Reveal>
            <SectionHeading
              eyebrow="Parcours"
              title="De l'INSTI Lokossa à l'agence Webgiverse"
              description="Un chemin construit entre la formation académique d'ingénieur et l'exigence des projets clients réels."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ABOUT_TIMELINE.map((step, i) => (
              <Reveal key={step.year} delay={i * 0.1}>
                <div className="glow-card relative h-full rounded-3xl border border-line bg-panel p-7">
                  <span className="inline-flex rounded-full border border-flame/30 bg-flame/10 px-3 py-1 text-xs font-semibold text-flame">
                    {step.year}
                  </span>
                  <h3 className="mt-4 font-display font-bold leading-snug text-paper">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-mist">{step.description}</p>
                  {i < ABOUT_TIMELINE.length - 1 && (
                    <span className="absolute -right-3 top-1/2 hidden h-px w-6 bg-flame/40 lg:block" />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* ---------- Matrice de compétences (Bento Grid) ---------- */}
        <div className="mt-28">
          <Reveal>
            <SectionHeading
              eyebrow="Compétences"
              title="Une matrice complète, du modèle IA au pixel"
              description="IA & automatisation, génie logiciel, design & produit : le trio qui permet de livrer des systèmes complets, seuls ou en équipe."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 lg:grid-cols-3 2xl:grid-cols-4">
            {SKILLS.map((skill, i) => {
              const Icon = SKILL_ICONS[i];
              return (
                <Reveal key={skill.category} delay={i * 0.1}>
                  <div className="glow-card h-full rounded-3xl border border-line bg-panel p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-flame/10 border border-flame/30 text-flame">
                      <Icon size={22} stroke={1.7} />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-paper">
                      {skill.category}
                    </h3>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {skill.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-line bg-night px-3 py-1.5 text-xs font-medium text-paper"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* ---------- Vision & Valeurs ---------- */}
        <div className="mt-28">
          <Reveal>
            <SectionHeading
              eyebrow="Vision & Valeurs"
              title="Comment je travaille, concrètement"
            />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {VALUES.map((value, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <Reveal key={value.title} delay={i * 0.1}>
                  <div className="h-full rounded-3xl border border-line bg-flame/6 p-8">
                    <Icon size={24} stroke={1.6} className="text-flame" />
                    <h3 className="mt-4 font-display text-lg font-bold text-paper">{value.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-mist">{value.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
