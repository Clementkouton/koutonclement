import {
  IconBrandWhatsapp,
  IconClock,
  IconShieldLock,
  IconTool,
} from "@tabler/icons-react";
import { BrandMark, BrandWord } from "@/components/brand-logo";
import { OWNER } from "@/lib/content";

/**
 * Écran de maintenance global — affiché aux visiteurs (et clients) quand le
 * mode maintenance est activé depuis /dashboard/admin/system. Les membres de
 * l'équipe connectés continuent d'accéder à la plateforme pour tester.
 */
export function MaintenanceScreen({ message }: { message: string | null }) {
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-night px-6 text-center">
      {/* Halo décoratif orange */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-flame/10 blur-3xl"
      />

      <div className="relative flex items-center gap-3">
        <BrandMark className="h-12 w-12" />
        <BrandWord className="text-2xl" />
      </div>

      <span className="relative mt-10 inline-flex items-center gap-2 rounded-full border border-flame/30 bg-flame/10 px-4 py-1.5 text-xs font-semibold text-flame">
        <IconTool size={14} stroke={1.8} />
        Maintenance en cours
      </span>

      <h1 className="relative mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight text-paper sm:text-4xl lg:text-5xl">
        Clément Labs revient très vite
      </h1>
      <p className="relative mt-4 max-w-xl text-base leading-relaxed text-mist">
        {message?.trim() ||
          "Nous effectuons une amélioration de la plateforme. Les services seront rétablis dans quelques minutes — merci de votre patience."}
      </p>

      <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3.5 py-1.5 text-xs font-medium text-mist">
          <IconClock size={13} stroke={1.8} className="text-flame" />
          {today}
        </span>
        <a
          href={OWNER.whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-green-500/40 bg-green-500/15 px-4 py-1.5 text-xs font-semibold text-green-400 transition-colors hover:bg-green-500/25"
        >
          <IconBrandWhatsapp size={14} stroke={1.8} />
          Contacter Clément Labs sur WhatsApp
        </a>
      </div>

      <p className="relative mt-10 flex items-center gap-1.5 text-xs text-mist/70">
        <IconShieldLock size={13} stroke={1.8} />
        Les membres connectés de l&apos;équipe Clément Labs continuent d&apos;accéder à la plateforme.
      </p>
    </div>
  );
}
