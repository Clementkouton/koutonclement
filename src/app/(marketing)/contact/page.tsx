import type { Metadata } from "next";
import {
  IconBrandWhatsapp,
  IconMail,
  IconBrandGithub,
  IconBrandLinkedin,
  IconMapPin,
  IconClock,
  IconCalendarEvent,
} from "@tabler/icons-react";
import { OWNER, PROJECTS, SERVICE_POLES } from "@/lib/content";
import { ContactForm } from "@/components/marketing/contact-form";
import { Reveal, SectionHeading } from "@/components/marketing/reveal";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Discutons de votre projet : automatisation IA, assistant virtuel ou SaaS sur mesure. Réponse sous 24h ouvrées. WhatsApp direct, e-mail et GitHub.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact — Clément Labs",
    description:
      "Discutons de votre projet : automatisation IA, assistant virtuel ou SaaS sur mesure. Réponse sous 24h ouvrées.",
    type: "website",
    url: `${SITE_URL}/contact`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact — Clément Labs",
    description: "Automatisation IA, SaaS sur mesure, sécurité web — réponse sous 24h ouvrées.",
  },
};

const AVAILABILITY_SLOTS = [
  { day: "Lundi — Vendredi", time: "09h00 — 18h00 (UTC+1)" },
  { day: "Samedi", time: "10h00 — 14h00 (sur RDV)" },
  { day: "Créneaux Europe", time: "14h00 — 18h00 (UTC+1)" },
];

/** Arrivée avec ?service=[slug] — pré-remplit le formulaire de contact (le parcours devis principal est désormais /devis?service=slug). */
const SERVICE_TYPE_BY_SLUG: Record<string, string> = {
  "developpement-web-saas": "Développement SaaS",
  "automatisation-ia": "Automatisation & IA",
  "assistants-virtuels-ia": "Assistant Virtuel (WhatsApp / Web)",
  "securite-web": "Audit & Sécurité Web",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ intent?: string; project?: string; service?: string }>;
}) {
  const { intent, project, service } = await searchParams;

  // Le paramètre ?service=[slug] préremplit le type de projet avec le service consulté.
  const serviceEntry = service ? SERVICE_POLES.find((pole) => pole.id === service) : undefined;
  const defaultType = serviceEntry
    ? SERVICE_TYPE_BY_SLUG[serviceEntry.id]
    : intent === "devis"
      ? "Développement SaaS"
      : intent === "project"
        ? "Automatisation & IA"
        : undefined;

  // Arrivée depuis un bouton « Demander une démo privée » d'une fiche projet :
  // le message est prérempli avec la plateforme concernée.
  const projectEntry = project ? PROJECTS.find((p) => p.slug === project) : undefined;
  const defaultMessage = projectEntry
    ? `Bonjour, je souhaite une démo privée de ${projectEntry.title}. Pouvez-vous me présenter la plateforme et ses fonctionnalités ?`
    : serviceEntry
      ? `Bonjour, je souhaite un devis pour votre service « ${serviceEntry.title} » (${serviceEntry.price.amountLabel}). Voici mon besoin :`
      : undefined;

  return (
    <div className="pt-32 pb-24">
      <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        <Reveal>
          <SectionHeading
            eyebrow="Contact"
            title="Parlons de votre projet"
            description="Décrivez votre besoin en deux minutes — je réponds personnellement sous 24h ouvrées avec une première analyse et un plan d'action."
          />
        </Reveal>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
          {/* Formulaire */}
          <Reveal>
            <div className="rounded-3xl border border-line bg-panel p-8 sm:p-10">
              <ContactForm defaultType={defaultType} defaultMessage={defaultMessage} />
            </div>
          </Reveal>

          {/* Coordonnées */}
          <Reveal delay={0.12}>
            <div className="space-y-5">
              {/* WhatsApp direct */}
              <a
                href={OWNER.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="glow-card flex items-center gap-4 rounded-2xl border border-green-400/30 bg-green-400/8 p-5 transition-colors hover:bg-green-400/12"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-400/15 text-green-400">
                  <IconBrandWhatsapp size={22} stroke={1.7} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-paper">WhatsApp — réponse la plus rapide</p>
                  <p className="text-xs text-mist">{OWNER.whatsapp}</p>
                </div>
              </a>

              {/* Email */}
              <a
                href={`mailto:${OWNER.email}`}
                className="glow-card flex items-center gap-4 rounded-2xl border border-line bg-panel p-5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-flame/15 text-flame">
                  <IconMail size={22} stroke={1.7} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-paper">E-mail professionnel</p>
                  <p className="text-xs text-mist">{OWNER.email}</p>
                </div>
              </a>

              {/* Réseaux */}
              <div className="grid grid-cols-2 gap-4">
                <a
                  href={OWNER.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glow-card flex flex-col gap-2.5 rounded-2xl border border-line bg-panel p-5"
                >
                  <IconBrandGithub size={22} stroke={1.7} className="text-flame" />
                  <p className="text-sm font-semibold text-paper">GitHub</p>
                  <p className="text-xs text-mist">github.com/Clementkouton</p>
                </a>
                <a
                  href={OWNER.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glow-card flex flex-col gap-2.5 rounded-2xl border border-line bg-panel p-5"
                >
                  <IconBrandLinkedin size={22} stroke={1.7} className="text-flame" />
                  <p className="text-sm font-semibold text-paper">LinkedIn</p>
                  <p className="text-xs text-mist">in/clementkouton</p>
                </a>
              </div>

              {/* Localisation */}
              <div className="flex items-start gap-4 rounded-2xl border border-line bg-panel p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-honey/15 text-honey">
                  <IconMapPin size={22} stroke={1.7} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-paper">Localisation</p>
                  <p className="text-xs leading-relaxed text-mist">{OWNER.location}</p>
                </div>
              </div>

              {/* Disponibilités */}
              <div className="rounded-2xl border border-line bg-panel p-5">
                <p className="flex items-center gap-2.5 text-sm font-semibold text-paper">
                  <IconClock size={18} stroke={1.7} className="text-flame" />
                  Créneaux de disponibilité
                </p>
                <div className="mt-4 space-y-2.5">
                  {AVAILABILITY_SLOTS.map((slot) => (
                    <div
                      key={slot.day}
                      className="flex items-center justify-between rounded-xl bg-night px-4 py-2.5 text-xs"
                    >
                      <span className="flex items-center gap-2 text-paper">
                        <IconCalendarEvent size={14} stroke={1.8} className="text-mist" />
                        {slot.day}
                      </span>
                      <span className="text-mist">{slot.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
