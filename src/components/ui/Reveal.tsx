"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** Порядковый номер для последовательного появления */
  index?: number;
  delay?: number;
  y?: number;
};

/**
 * Плавное появление при прокрутке (только opacity + transform).
 * При prefers-reduced-motion смещение отключает MotionConfig reducedMotion="user".
 */
export function Reveal({ children, className, index = 0, delay = 0, y = 24 }: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: delay + index * 0.08 }}
    >
      {children}
    </motion.div>
  );
}
