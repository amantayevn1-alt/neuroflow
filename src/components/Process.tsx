import { siteConfig } from "@/config/site";
import { Reveal } from "./ui/Reveal";
import { GridPulse } from "./ui/grid-pulse";
import { SectionHeading } from "./ui/SectionHeading";

export function Process() {
  const { process } = siteConfig;

  return (
    <section id="process" aria-labelledby="process-title" className="relative py-20 sm:py-28">
      {/* Интерактивная сетка: подсвечивается под курсором. Плавно гаснет к верху и низу секции */}
      <GridPulse className="[mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)]" />

      <div className="container-page relative z-10 grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div data-grid-avoid className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading id="process-title" eyebrow={process.eyebrow} title={process.title} />
          <Reveal index={1}>
            <p className="mt-5 max-w-md leading-relaxed text-muted">{process.subtitle}</p>
          </Reveal>
        </div>

        <ol className="relative">
          {/* вертикальная линия прогресса */}
          <span
            className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-accent via-violet/60 to-transparent sm:left-[31px]"
            aria-hidden="true"
          />
          {process.steps.map((step, i) => (
            <li key={step.title} className="relative pb-6 last:pb-0">
              <Reveal index={i}>
                <div className="flex gap-5 sm:gap-7">
                  <div
                    className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-line-strong bg-bg text-lg font-extrabold tabular-nums text-fg sm:h-16 sm:w-16 sm:text-xl"
                    aria-hidden="true"
                  >
                    <span className="text-gradient">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="card flex-1 p-6 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-accent/30 sm:p-7">
                    <h3 data-grid-avoid className="text-xl font-bold tracking-tight">
                      <span className="sr-only">Шаг {i + 1}. </span>
                      {step.title}
                    </h3>
                    <p data-grid-avoid className="mt-2.5 leading-relaxed text-muted">
                      {step.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
