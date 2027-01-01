import { BellRing, Bot, ClipboardList, Inbox, ShieldCheck, Table2 } from "lucide-react";
import { Fragment } from "react";
import { siteConfig } from "@/config/site";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

const stepIcons = [Inbox, Bot, ClipboardList, Table2, BellRing];

export function AutomationFlow() {
  const { flow } = siteConfig;

  return (
    <section id="flow" aria-labelledby="flow-title" className="py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading id="flow-title" eyebrow={flow.eyebrow} title={flow.title} subtitle={flow.caption} />

        <Reveal className="mt-12 lg:mt-16">
          <figure className="relative overflow-hidden rounded-[28px] border border-line bg-[#0c1220] p-5 sm:p-8 lg:p-10">
            {/* мягкое локальное свечение */}
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-64 w-[70%] -translate-x-1/2 rounded-full bg-accent/15 blur-[90px]"
              aria-hidden="true"
            />

            <div className="relative mb-8 flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.04] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                {flow.badge}
              </span>
              <span className="inline-flex items-center gap-2 text-sm text-muted">
                <ShieldCheck className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                {flow.humanNote}
              </span>
            </div>

            <ol className="relative flex flex-col items-stretch lg:flex-row lg:items-center" aria-label="Схема автоматизации заявки">
              {flow.steps.map((step, i) => {
                const Icon = stepIcons[i];
                const last = i === flow.steps.length - 1;
                return (
                  <Fragment key={step.title}>
                    <li className="lg:flex-1">
                      <Reveal index={i} y={16}>
                        <div
                          className={`flex items-center gap-4 rounded-2xl border p-4 lg:flex-col lg:items-start lg:gap-0 lg:p-5 ${
                            last ? "border-accent/40 bg-accent/10" : "border-line bg-surface/80"
                          }`}
                        >
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                              last ? "bg-accent text-white shadow-[0_0_24px_rgb(59_130_246/0.6)]" : "bg-white/[0.06] text-accent-soft"
                            }`}
                            aria-hidden="true"
                          >
                            <Icon className="h-5 w-5" strokeWidth={1.8} />
                          </div>
                          <div className="lg:mt-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-subtle">
                              {flow.stepLabel} {i + 1}
                            </p>
                            <p className="mt-0.5 font-bold leading-snug">{step.title}</p>
                            <p className="mt-1 text-sm leading-snug text-muted">{step.text}</p>
                          </div>
                        </div>
                      </Reveal>
                    </li>
                    {!last ? (
                      <li aria-hidden="true" className="flex justify-start pl-[37px] lg:block lg:w-10 lg:shrink-0 lg:pl-0">
                        <div className="flow-connector flow-connector--vertical h-8 w-px lg:hidden" style={{ ["--delay" as string]: `${i * 0.5}s` }} />
                        <div
                          className="flow-connector hidden h-px w-full lg:block"
                          style={{ ["--delay" as string]: `${i * 0.5}s`, ["--travel" as string]: "60px" }}
                        />
                      </li>
                    ) : null}
                  </Fragment>
                );
              })}
            </ol>

            <figcaption className="relative mt-8 border-t border-line pt-6 text-sm leading-relaxed text-subtle">
              {flow.disclaimer}
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
