"use client";

import { useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { faq } from "@/content/site";
import { SectionHeading } from "@/components/SectionHeading";

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="border-b border-line bg-surface py-20 lg:py-24">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
        <SectionHeading
          eyebrow="FAQ"
          title="Les questions que tout le monde pose."
          description="Budget, délais, propriété du code, sécurité des données : voici des réponses franches. Il en manque une ? Écrivez-nous."
        />

        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {faq.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.question}
                className={`rounded-2xl border transition-colors ${
                  isOpen ? "border-electric bg-background" : "border-line bg-background hover:border-electric"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-base font-bold text-foreground">{item.question}</span>
                  <IconChevronDown
                    className={`h-5 w-5 shrink-0 text-muted transition-transform ${isOpen ? "rotate-180 text-electric" : ""}`}
                  />
                </button>
                {isOpen ? (
                  <div className="px-6 pb-6">
                    <p className="text-sm leading-relaxed text-muted">{item.answer}</p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
