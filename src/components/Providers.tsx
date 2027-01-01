"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Учитываем prefers-reduced-motion во всех анимациях Motion */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
