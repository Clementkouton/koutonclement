import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { services } from "@/content/site";
import { ServiceIcon } from "@/components/icons";
import { SectionHeading } from "@/components/SectionHeading";

function MiniCode() {
  return (
    <div className="space-y-1.5">
      <div className="h-2 w-3/4 rounded-full bg-electric-soft"></div>
      <div className="h-2 w-1/2 rounded-full bg-surface-alt"></div>
      <div className="h-2 w-2/3 rounded-full bg-violet-soft"></div>
      <div className="h-2 w-1/3 rounded-full bg-surface-alt"></div>
      <div className="h-2 w-1/2 rounded-full bg-electric-soft"></div>
    </div>
  );
}

function MiniChat() {
  return (
    <div className="space-y-2">
      <div className="ml-auto w-3/4 rounded-xl rounded-tr-sm bg-[#1D4ED8] px-3 py-2">
        <p className="text-[10px] leading-snug text-white">Quelle est notre politique de remboursement ?</p>
      </div>
      <div className="w-4/5 rounded-xl rounded-tl-sm bg-surface px-3 py-2">
        <p className="text-[10px] leading-snug text-muted">Conditions générales, article 4.2 — source citée.</p>
      </div>
      <div className="flex gap-1.5">
        <span className="rounded-full bg-violet-soft px-2 py-0.5 text-[9px] font-semibold text-violet">PDF</span>
        <span className="rounded-full bg-violet-soft px-2 py-0.5 text-[9px] font-semibold text-violet">Notion</span>
      </div>
    </div>
  );
}

function MiniScan() {
  return (
    <div className="space-y-1.5">
      {[
        { label: "Contrôle d'accès", ok: true },
        { label: "En-têtes HTTP", ok: true },
        { label: "Dépendances", ok: false },
      ].map((item) => (
        <div key={item.label} className="flex items-center justify-between rounded-lg bg-surface px-2.5 py-1.5">
          <span className="text-[10px] font-medium text-muted">{item.label}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
              item.ok ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
            }`}
          >
            {item.ok ? "OK" : "1 faille"}
          </span>
        </div>
      ))}
    </div>
  );
}

function MiniFlow() {
  return (
    <div className="flex items-center gap-1.5">
      {["Email", "IA", "CRM"].map((node, index) => (
        <span key={node} className="flex items-center gap-1.5">
          <span className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[10px] font-semibold text-foreground">
            {node}
          </span>
          {index < 2 ? (
            <span className="h-0.5 w-4 rounded-full bg-[#1D4ED8]" aria-hidden="true"></span>
          ) : null}
        </span>
      ))}
      <span className="rounded-lg bg-success-soft px-2 py-1.5 text-[9px] font-bold text-success">24h/24</span>
    </div>
  );
}

function MiniKanban() {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {["À faire", "En cours", "Livré"].map((column, columnIndex) => (
        <div key={column} className="rounded-lg bg-surface px-1.5 py-1.5">
          <p className="mb-1 text-[9px] font-bold text-muted">{column}</p>
          <div
            className={`h-1.5 w-full rounded-full ${columnIndex === 0 ? "bg-surface-alt" : columnIndex === 1 ? "bg-electric-soft" : "bg-success-soft"}`}
          ></div>
          <div
            className={`mt-1 h-1.5 w-3/4 rounded-full ${columnIndex === 1 ? "bg-[#1D4ED8]" : "bg-surface-alt"}`}
          ></div>
        </div>
      ))}
    </div>
  );
}

function MiniProgress() {
  return (
    <div className="space-y-2">
      {[
        { label: "Session 1", value: "100 %" },
        { label: "Session 2", value: "75 %" },
        { label: "Atelier", value: "45 %" },
      ].map((row) => (
        <div key={row.label}>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-medium text-muted">{row.label}</span>
            <span className="text-[10px] font-bold text-foreground">{row.value}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-alt">
            <div className="h-1.5 rounded-full bg-violet" style={{ width: row.value }}></div>
          </div>
        </div>
      ))}
    </div>
  );
}

const miniUis: Record<string, () => React.ReactElement> = {
  "developpement-web-saas": MiniCode,
  "assistants-virtuels-rag": MiniChat,
  "audit-securite-web": MiniScan,
  "automatisation-ia": MiniFlow,
  "produit-ia-ops": MiniKanban,
  "coaching-dirigeant-ia": MiniProgress,
};

const bentoSlugs = [
  "developpement-web-saas",
  "assistants-virtuels-rag",
  "audit-securite-web",
  "automatisation-ia",
  "produit-ia-ops",
  "coaching-dirigeant-ia",
];

export function ServiceBento() {
  const bentoServices = bentoSlugs
    .map((slug) => services.find((service) => service.slug === slug))
    .filter((service): service is (typeof services)[number] => service !== undefined);

  return (
    <section className="border-b border-line bg-surface py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="Nos services"
          title="Six expertises, un seul partenaire."
          description="De la première ligne de code à l'agent en production : Webgiverse couvre tout le cycle — développement, IA, automatisation, sécurité et accompagnement."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {bentoServices.map((service) => {
            const MiniUi = miniUis[service.slug] ?? MiniCode;
            const isElectric = service.accent === "electric";
            return (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="group flex flex-col rounded-2xl border border-line bg-background p-6 transition-all hover:border-electric hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                      isElectric ? "bg-electric-soft text-electric" : "bg-violet-soft text-violet"
                    }`}
                  >
                    <ServiceIcon icon={service.icon} className="h-5.5 w-5.5" />
                  </span>
                  <IconArrowRight className="h-4 w-4 text-muted transition-all group-hover:translate-x-1 group-hover:text-electric" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-foreground">{service.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{service.tagline}</p>
                <div className="mt-5 rounded-xl border border-line bg-surface p-3.5">
                  <MiniUi />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-muted">
            Découvrez les six autres expertises : agences n8n, Agent IA, Claude, OpenAI, acculturation et audit IA.
          </p>
          <Link
            href="/services/developpement-web-saas"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-electric hover:text-electric"
          >
            Voir les 12 services
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
