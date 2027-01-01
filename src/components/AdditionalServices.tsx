"use client";

import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { selectPlan } from "@/lib/plan";
import { icons } from "./icons";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";
import { TiltCard } from "./ui/TiltCard";

export function AdditionalServices() {
  const { services } = siteConfig;

  return (
    <section id="services" aria-labelledby="services-title" className="py-20 sm:py-28">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading id="services-title" eyebrow={services.eyebrow} title={services.title} />
          <Reveal index={1} className="shrink-0">
            <p className="text-sm text-muted">{services.priceNote}</p>
            <button
              type="button"
              onClick={() => selectPlan("custom")}
              className="group mt-3 inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/[0.04] px-5 py-3 font-semibold transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10"
            >
              {services.cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {services.items.map((item, i) => {
            const Icon = icons[item.icon];
            const wide = i === 0;
            return (
              <li key={item.title} className={wide ? "sm:col-span-2" : ""}>
                <Reveal index={i % 3} className="h-full">
                  <TiltCard
                    max={wide ? 2.5 : 5}
                    className={`card group h-full overflow-hidden p-7 transition-colors duration-300 hover:border-violet/35 sm:p-8 ${
                      wide ? "bg-gradient-to-br from-violet/[0.14] via-surface/90 to-accent/[0.08]" : ""
                    }`}
                  >
                    {wide ? (
                      <div
                        className="pointer-events-none absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-violet/25 blur-[70px]"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div
                      className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-violet/30 bg-violet/10 text-[#c4b5fd] transition-colors duration-300 group-hover:bg-violet/20"
                      aria-hidden="true"
                    >
                      <Icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                    </div>
                    <h3 className={`relative mt-6 font-bold tracking-tight ${wide ? "text-2xl sm:text-[28px]" : "text-xl"}`}>{item.title}</h3>
                    <p className={`relative mt-3 leading-relaxed text-muted ${wide ? "max-w-xl sm:text-lg" : ""}`}>{item.text}</p>
                  </TiltCard>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
