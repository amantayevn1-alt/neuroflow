"use client";

import { ArrowRight, Check, Info } from "lucide-react";
import { siteConfig, type Plan } from "@/config/site";
import { selectPlan } from "@/lib/plan";
import { Reveal } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

function Price({ plan }: { plan: Plan }) {
  return (
    <p className="mt-5 flex items-baseline gap-2">
      <span className="text-5xl font-extrabold tracking-[-0.03em] sm:text-[56px]">{plan.price}</span>
      <span className="text-base font-semibold text-muted">/ {siteConfig.pricing.currencyNote}</span>
    </p>
  );
}

function Features({ plan, twoColumns = false }: { plan: Plan; twoColumns?: boolean }) {
  return (
    <ul className={`grid gap-3 ${twoColumns ? "md:grid-cols-2 md:gap-x-8" : ""}`}>
      {plan.features.map((f) => (
        <li key={f} className="flex gap-3 text-[15px] leading-snug text-[#cbd5e1]">
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
              plan.featured ? "bg-gradient-to-br from-accent to-violet text-white" : "bg-accent/15 text-accent-soft"
            }`}
            aria-hidden="true"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}

function Note({ text }: { text: string }) {
  return (
    <p className="flex gap-2 text-sm leading-relaxed text-subtle">
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </p>
  );
}

function PlanButton({ plan, primary }: { plan: Plan; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => selectPlan(plan.id)}
      aria-label={`${plan.cta} — выбрать тариф «${plan.name}» в форме заявки`}
      className={`group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-semibold transition-[transform,background-color,box-shadow,border-color] duration-200 hover:-translate-y-0.5 ${
        primary
          ? "bg-gradient-to-r from-accent to-violet text-white shadow-[0_14px_40px_-14px_rgb(139_92_246/0.9)] hover:shadow-[0_18px_50px_-12px_rgb(139_92_246/1)]"
          : "border border-line-strong bg-white/[0.04] text-fg hover:border-accent/50 hover:bg-accent/10"
      }`}
    >
      {plan.cta}
      <ArrowRight className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
    </button>
  );
}

export function Pricing() {
  const { pricing } = siteConfig;
  const regular = pricing.plans.filter((p) => !p.featured);
  const featured = pricing.plans.filter((p) => p.featured);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative py-20 sm:py-28">
      <div
        className="pointer-events-none absolute left-1/2 top-1/3 h-[520px] w-[min(900px,100%)] -translate-x-1/2 rounded-full bg-violet/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="container-page relative">
        <SectionHeading id="pricing-title" eyebrow={pricing.eyebrow} title={pricing.title} subtitle={pricing.subtitle} align="center" />

        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-2">
          {regular.map((plan, i) => (
            <Reveal key={plan.id} index={i} className="h-full">
              <article aria-labelledby={`plan-${plan.id}`} className="card flex h-full flex-col p-7 sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 id={`plan-${plan.id}`} className="text-sm font-bold uppercase tracking-[0.16em] text-muted">
                    {plan.name}
                  </h3>
                  {plan.badge ? (
                    <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-bold text-accent-soft">
                      {plan.badge}
                    </span>
                  ) : null}
                </div>
                <Price plan={plan} />
                <p className="mt-4 leading-relaxed text-muted">{plan.description}</p>
                <div className="my-7 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                <Features plan={plan} />
                <div className="mt-auto pt-8">
                  <PlanButton plan={plan} />
                  <div className="mt-4">
                    <Note text={plan.note} />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}

          {featured.map((plan) => (
            <Reveal key={plan.id} className="lg:col-span-2">
              <div className="gradient-border shadow-[0_0_60px_-10px_rgb(59_130_246/0.35),0_0_120px_-30px_rgb(139_92_246/0.45)]">
                <article
                  aria-labelledby={`plan-${plan.id}`}
                  className="relative overflow-hidden rounded-[27px] bg-[#0d1322] p-7 sm:p-9 lg:p-11"
                >
                  <div
                    className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-[90px]"
                    aria-hidden="true"
                  />
                  <div className="relative grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
                    <div className="flex flex-col">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 id={`plan-${plan.id}`} className="text-sm font-bold uppercase tracking-[0.16em] text-[#c4b5fd]">
                          {plan.name}
                        </h3>
                        {plan.badge ? (
                          <span className="rounded-full bg-gradient-to-r from-accent to-violet px-3 py-1 text-xs font-bold text-white">
                            {plan.badge}
                          </span>
                        ) : null}
                      </div>
                      <Price plan={plan} />
                      <p className="mt-4 leading-relaxed text-muted">{plan.description}</p>
                      <div className="mt-8 lg:mt-auto lg:pt-8">
                        <PlanButton plan={plan} primary />
                        <div className="mt-4">
                          <Note text={plan.note} />
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="mb-5 text-sm font-bold uppercase tracking-[0.14em] text-subtle">{pricing.includedLabel}</p>
                      <Features plan={plan} twoColumns />
                    </div>
                  </div>
                </article>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <div className="rounded-[20px] border border-line bg-surface/60 p-5 sm:p-6">
            <p className="flex gap-3 text-sm leading-relaxed text-muted sm:text-[15px]">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent-soft" aria-hidden="true" />
              <span>{pricing.footnote}</span>
            </p>
          </div>
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => selectPlan("custom")}
              className="group inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold text-accent-soft underline decoration-accent/40 underline-offset-4 transition-colors hover:text-fg hover:decoration-fg/60"
            >
              {pricing.customLink}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
