import { testimonials } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

export function TestimonialsSection() {
  return (
    <section className="border-b border-line bg-background py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="Témoignages"
          title="Ils ont passé à l'action avant vous."
          description="Des équipes qui ont confié leurs projets à Webgiverse, et les résultats qu'elles mesurent aujourd'hui."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.author}
              className="flex flex-col rounded-2xl border border-line bg-surface p-7"
            >
              <span className="font-display text-5xl leading-none text-electric" aria-hidden="true">
                &ldquo;
              </span>
              <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-foreground sm:text-base">
                {testimonial.quote}
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-electric-soft font-display text-sm font-bold text-electric">
                  {testimonial.author.charAt(0)}
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">{testimonial.author}</p>
                  <p className="text-xs text-muted">{testimonial.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted">
          Témoignages publiés avec l&apos;accord des clients. Références vérifiables sur demande.
        </p>
      </div>
    </section>
  );
}
