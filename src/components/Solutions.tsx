import { Bot, Lightbulb } from "lucide-react";
import { siteConfig } from "@/config/site";
import { icons } from "./icons";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";
import { TiltCard } from "./ui/TiltCard";

export function Solutions() {
  const { solutions } = siteConfig;
  const diffIcons = [Lightbulb, Bot];

  return (
    <section id="solutions" aria-labelledby="solutions-title" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading id="solutions-title" eyebrow={solutions.eyebrow} title={solutions.title} subtitle={solutions.subtitle} />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-5">
          {solutions.items.map((item, i) => {
            const Icon = icons[item.icon];
            return (
              <li key={item.title}>
                <Reveal index={i % 3} className="h-full">
                  <TiltCard className="card group h-full p-7 transition-colors duration-300 hover:border-accent/30 sm:p-8">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent-soft transition-colors duration-300 group-hover:bg-accent/20"
                      aria-hidden="true"
                    >
                      <Icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-6 text-xl font-bold tracking-tight">{item.title}</h3>
                    <p className="mt-3 leading-relaxed text-muted">{item.text}</p>
                    <span className="absolute right-7 top-7 text-sm font-semibold tabular-nums text-subtle" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </TiltCard>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <Reveal className="mt-5 lg:mt-6">
          <div className="grid overflow-hidden rounded-[24px] border border-line bg-gradient-to-r from-accent/[0.08] via-transparent to-violet/[0.1] md:grid-cols-2">
            {solutions.difference.map((d, i) => {
              const Icon = diffIcons[i];
              return (
                <div key={d.label} className={`flex gap-4 p-6 sm:p-8 ${i === 1 ? "border-t border-line md:border-l md:border-t-0" : ""}`}>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      i === 0 ? "bg-accent/15 text-accent-soft" : "bg-violet/15 text-[#c4b5fd]"
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <p className="leading-relaxed text-muted">
                    <strong className="font-bold text-fg">{d.label}</strong> {d.text}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
