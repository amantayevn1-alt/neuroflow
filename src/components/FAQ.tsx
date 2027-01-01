"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { GridPulse } from "./ui/grid-pulse";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

export function FAQ() {
  const { faq } = siteConfig;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative py-20 sm:py-28">
      {/* Интерактивная сетка: подсвечивается под курсором. Плавно гаснет к верху и низу секции */}
      <GridPulse className="[mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)]" />

      <div className="container-page relative z-10 grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <div data-grid-avoid className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading id="faq-title" eyebrow={faq.eyebrow} title={faq.title} />
        </div>

        <div className="divide-y divide-line border-y border-line">
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            const buttonId = `faq-button-${i}`;
            const panelId = `faq-panel-${i}`;
            return (
              <Reveal key={item.q} index={i % 4} y={12}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left text-base font-bold leading-snug transition-colors hover:text-accent-soft sm:text-lg"
                  >
                    <span data-grid-avoid>{item.q}</span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-300 ${
                        isOpen ? "rotate-45 border-accent bg-accent text-white" : "border-line-strong text-muted group-hover:border-accent/50"
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  data-open={isOpen}
                  inert={!isOpen}
                  className="accordion-panel"
                >
                  <div>
                    <p data-grid-avoid className="max-w-2xl pb-6 pr-12 leading-relaxed text-muted">
                      {item.a}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
