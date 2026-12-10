import {
  IconShieldLock,
  IconUsersGroup,
  IconDatabase,
  IconCode,
  IconServer,
  IconShieldHalf,
} from "@tabler/icons-react";
import { securityPoints } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

const pointIcons = [IconUsersGroup, IconShieldLock, IconDatabase, IconCode, IconServer, IconShieldHalf];

export function SecurityAndCollab() {
  return (
    <section className="border-b border-line bg-navy-deep py-20 text-navy-foreground lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col items-center text-center">
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-electric">
            Sécurité &amp; collaboration
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Votre confiance est une infrastructure, pas une promesse.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-muted sm:text-lg">
            Ingénierie de sécurité appliquée dès la première ligne de code : contrôle d&apos;accès, chiffrement,
            traçabilité et propriété totale de vos actifs.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {securityPoints.map((point, index) => {
            const IconComponent = pointIcons[index % pointIcons.length];
            return (
              <div
                key={point.title}
                className="rounded-2xl border border-[#1E293B] bg-surface p-6 transition-colors hover:border-electric"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-electric-soft text-electric">
                  <IconComponent className="h-5.5 w-5.5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-white">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-muted">{point.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-[#1E293B] bg-navy p-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h3 className="font-display text-lg font-bold text-white">Le Portail Client Webgiverse</h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-navy-muted">
              Un espace sécurisé pour chaque client : avancement du projet en temps réel, livrables déposés, échanges
              tracés et validations à signer. RBAC strict, sessions chiffrées, journal d&apos;accès complet.
            </p>
          </div>
          <span className="rounded-full bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white">
            Inclus dans chaque projet
          </span>
        </div>
      </div>
    </section>
  );
}
