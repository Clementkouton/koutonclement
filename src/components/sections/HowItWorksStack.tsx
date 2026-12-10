import { workSteps } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

export function HowItWorksStack() {
  return (
    <section className="border-b border-line bg-surface py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="Comment ça marche"
          title="Trois étapes, zéro zone d'ombre."
          description="Un process éprouvé sur des dizaines de projets : cadrage clair, itérations visibles, livraison documentée. Vous savez toujours où en est votre projet."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {workSteps.map((step, index) => (
            <div
              key={step.number}
              className="relative rounded-2xl border border-line bg-background p-7"
              style={{ marginTop: index > 0 ? `${index * 14}px` : undefined }}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-bold text-electric">{step.number}</span>
                <span className="rounded-full bg-electric-soft px-3 py-1 text-xs font-semibold text-electric">
                  {step.duration}
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-foreground">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.description}</p>
              <ul className="mt-5 space-y-2">
                {step.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-muted">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-violet" aria-hidden="true"></span>
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-6 h-1.5 w-full rounded-full bg-surface-alt">
                <div
                  className="h-1.5 rounded-full bg-[#1D4ED8]"
                  style={{ width: `${((index + 1) / workSteps.length) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
