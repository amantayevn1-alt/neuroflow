import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type Props = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
};

export function SectionHeading({ id, eyebrow, title, subtitle, align = "left" }: Props) {
  const center = align === "center";
  return (
    <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="eyebrow">
        <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_#3b82f6]" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 id={id} className="mt-4 text-balance text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle ? <p className="mt-5 text-pretty text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p> : null}
    </Reveal>
  );
}
