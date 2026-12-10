import type { Metadata } from "next";
import { IconMail, IconBrandWhatsapp, IconMapPin, IconClock } from "@tabler/icons-react";
import { siteConfig, contactChannels, workSteps } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez Webgiverse pour votre audit gratuit : décrivez votre besoin et recevez une réponse personnelle de Clément sous 24 heures ouvrées.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Parlons de votre projet."
        description="Décrivez votre besoin en quelques lignes : nous vous répondons sous 24 heures ouvrées avec les prochaines étapes et, si pertinent, une proposition d'audit de cadrage gratuit."
      />

      <section className="py-16 lg:py-20">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
            <ContactForm />

            <div className="space-y-6">
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h2 className="font-display text-lg font-bold text-foreground">Contact direct</h2>
                <ul className="mt-5 space-y-4">
                  {contactChannels.map((channel) => (
                    <li key={channel.label} className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-soft text-electric">
                        {channel.label.startsWith("WhatsApp") ? (
                          <IconBrandWhatsapp className="h-5 w-5" />
                        ) : channel.label === "Email" ? (
                          <IconMail className="h-5 w-5" />
                        ) : channel.label === "Horaires" ? (
                          <IconClock className="h-5 w-5" />
                        ) : (
                          <IconMapPin className="h-5 w-5" />
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{channel.label}</p>
                        {channel.href ? (
                          <a href={channel.href} className="mt-0.5 block text-sm font-semibold text-foreground hover:text-electric">
                            {channel.value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-sm font-semibold text-foreground">{channel.value}</p>
                        )}
                        <p className="mt-1 text-xs leading-relaxed text-muted">{channel.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 rounded-xl bg-electric-soft px-4 py-3 text-xs leading-relaxed text-electric">
                  Réponse garantie sous 24 heures ouvrées, par Clément en personne — pas un accusé de réception
                  automatique.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-6">
                <h2 className="font-display text-lg font-bold text-foreground">Ce qui se passe ensuite</h2>
                <ol className="mt-5 space-y-4">
                  {workSteps.map((step) => (
                    <li key={step.number} className="flex gap-3.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet font-display text-xs font-bold text-white">
                        {step.number}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-foreground">{step.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
