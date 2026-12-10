import { integrations } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

type IntegrationOrbitsProps = {
  integrations: string[];
};

function OrbitRing({
  items,
  radius,
  reverse,
}: {
  items: string[];
  radius: number;
  reverse?: boolean;
}) {
  return (
    <div className={`absolute inset-0 ${reverse ? "orbit-spin-reverse" : "orbit-spin"}`}>
      {items.map((item, index) => {
        const angle = (360 / items.length) * index;
        return (
          <div
            key={item}
            className="absolute left-1/2 top-1/2"
            style={{ transform: `rotate(${angle}deg) translateY(-${radius}px)` }}
          >
            <div className={reverse ? "orbit-spin" : "orbit-spin-reverse"}>
              <span className="inline-block -translate-x-1/2 -translate-y-1/2 rounded-full border border-line bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm">
                {item}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function IntegrationOrbits() {
  const ringOne = integrations.slice(0, 6);
  const ringTwo = integrations.slice(6, 12);

  return (
    <section className="overflow-hidden border-b border-line bg-background py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="Intégrations"
          title="Vos outils, connectés. On ne remplace rien."
          description="Les agents et workflows Webgiverse s'appuient sur les outils que vous utilisez déjà : WhatsApp, Slack, votre CRM, vos fichiers, votre comptabilité. Aucune migration forcée."
        />

        <div className="relative mx-auto mt-16 h-[420px] max-w-2xl sm:h-[480px]">
          <div
            className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line"
            aria-hidden="true"
          ></div>
          <div
            className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line"
            aria-hidden="true"
          ></div>

          <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
            <div className="flex h-28 w-28 flex-col items-center justify-center rounded-2xl border border-line bg-surface shadow-md">
              <span className="font-display text-2xl font-bold text-electric">+12</span>
              <span className="mt-1 text-center text-[11px] font-semibold leading-tight text-muted">
                intégrations
                <br />
                natives
              </span>
            </div>
          </div>

          <OrbitRing items={ringOne} radius={120} />
          <OrbitRing items={ringTwo} radius={190} reverse />
        </div>

        <div className="mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-2">
          {integrations.map((item) => (
            <span
              key={item}
              className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-muted"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
