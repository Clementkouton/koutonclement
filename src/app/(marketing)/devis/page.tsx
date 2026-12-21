import type { Metadata } from "next";
import {
  IconClock,
  IconCreditCard,
  IconFileInvoice,
  IconSparkles,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import { DevisSimulator } from "@/components/marketing/devis-simulator";
import { Reveal } from "@/components/marketing/reveal";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Estimation & Devis en ligne — Simulateur interactif",
  description:
    "Configurez votre projet (Développement Web & SaaS, Automatisation IA, Assistant virtuel, Audit & Sécurité) et obtenez une fourchette estimative instantanée en FCFA, USD ou EUR. Devis détaillé gratuit sous 24h.",
  alternates: { canonical: "/devis" },
  openGraph: {
    title: "Estimation & Devis en ligne — Clément Labs",
    description:
      "Simulateur interactif : fourchette estimative instantanée en FCFA, USD ou EUR. Devis détaillé gratuit sous 24h.",
    type: "website",
    url: `${SITE_URL}/devis`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Estimation & Devis en ligne",
    description: "Simulateur interactif — fourchette estimative instantanée, devis gratuit sous 24h.",
  },
};

interface Props {
  searchParams: Promise<{ service?: string }>;
}

/**
 * Page /devis — simulateur interactif d'estimation en 2 colonnes :
 * configurateur en 4 étapes à gauche, récapitulatif sticky temps réel à droite.
 * Le paramètre ?service=[slug] (boutons « Demander un devis sur mesure » des
 * fiches services) pré-sélectionne automatiquement le pôle correspondant.
 */
export default async function DevisPage({ searchParams }: Props) {
  const { service } = await searchParams;

  return (
    <div className="pt-32 pb-24">
      <div className="w-full max-w-[1640px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* ---------- Hero ---------- */}
        <div className="no-print mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-flame/30 bg-flame/10 px-4 py-1.5 text-xs font-semibold text-flame">
            <IconSparkles size={14} stroke={1.8} />
            Simulateur interactif — estimation en temps réel
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-paper sm:text-4xl lg:text-5xl">
            Estimez votre projet en 2 minutes
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-mist">
            Configurez votre besoin étape par étape : pôles, options complémentaires et délai.
            La fourchette estimative se recalcule en direct — convertissez-la en FCFA, USD ou EUR,
            puis recevez votre devis officiel détaillé gratuitement.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-medium text-mist">
              <IconClock size={13} stroke={1.8} className="text-flame" />
              Réponse sous 24h ouvrées
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-medium text-mist">
              <IconCreditCard size={13} stroke={1.8} className="text-flame" />
              Paiement SasPay — Mobile Money &amp; carte
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-medium text-mist">
              <IconBrandWhatsapp size={13} stroke={1.8} className="text-green-400" />
              Suivi WhatsApp direct
            </span>
          </div>
        </div>

        {/* ---------- Simulateur 2 colonnes ---------- */}
        <DevisSimulator preselectedService={service} />

        {/* ---------- Bandeau réassurance ---------- */}
        <Reveal className="no-print mt-14">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-panel p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-flame/30 bg-flame/15 text-flame">
                <IconFileInvoice size={20} stroke={1.8} />
              </span>
              <h2 className="mt-4 font-display text-sm font-bold text-paper">Devis détaillé sous 24h</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                Chaque demande est analysée individuellement : périmètre précis, jalons, livrables
                et options — sans engagement ni frais.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-panel p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-flame/30 bg-flame/15 text-flame">
                <IconCreditCard size={20} stroke={1.8} />
              </span>
              <h2 className="mt-4 font-display text-sm font-bold text-paper">Paiement échelonné via SasPay</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                Mobile Money (MTN, Moov, Celtiis), carte bancaire ou virement. Facture officielle
                disponible dans votre espace client, payable en ligne.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-panel p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-500/30 bg-green-500/15 text-green-400">
                <IconBrandWhatsapp size={20} stroke={1.8} />
              </span>
              <h2 className="mt-4 font-display text-sm font-bold text-paper">Suivi WhatsApp direct</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                Une question après l&apos;estimation ? Chaque devis reçoit une référence unique et
                un lien de discussion WhatsApp pré-rempli avec Clément.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
