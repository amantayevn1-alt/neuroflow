import { ArrowRight, Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { HeroVisual } from "./HeroVisual";
import { GridPulse } from "./ui/grid-pulse";
import { Reveal } from "./ui/Reveal";

export function Hero() {
  const { hero } = siteConfig;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pb-20 pt-28 sm:pt-36 lg:pb-28 lg:pt-40">
      {/* Интерактивная сетка под первым экраном: подсвечивается под курсором */}
      <GridPulse />

      <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        <div className="relative z-10">
          <Reveal>
            <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-[#cbd5e1]">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-accent opacity-60 blur-[3px]" />
                <span className="relative h-2 w-2 rounded-full bg-accent" />
              </span>
              {hero.badge}
            </p>
          </Reveal>

          <Reveal index={1}>
            <h1
              id="hero-title"
              data-grid-avoid
              className="mt-7 text-[40px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-[68px]"
            >
              <span className="block">{hero.titleLine1}</span>
              <span className="text-gradient block pb-1">{hero.titleLine2}</span>
            </h1>
          </Reveal>

          <Reveal index={2}>
            <p data-grid-avoid className="mt-6 max-w-[560px] text-pretty text-base leading-relaxed text-muted sm:text-lg">
              {hero.subtitle}
            </p>
          </Reveal>

          <Reveal index={3}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#contact"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-white shadow-[0_14px_40px_-12px_rgb(59_130_246/0.9)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#4f8ff7] hover:shadow-[0_18px_50px_-12px_rgb(59_130_246/1)]"
              >
                {hero.primaryCta}
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center rounded-full border border-line-strong bg-white/[0.03] px-7 py-4 text-base font-semibold text-fg transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.07]"
              >
                {hero.secondaryCta}
              </a>
            </div>
          </Reveal>

          <Reveal index={4}>
            <ul data-grid-avoid className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {hero.notes.map((note) => (
                <li key={note} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                  {note}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="relative">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
