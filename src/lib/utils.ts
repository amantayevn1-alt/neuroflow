import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Склейка классов Tailwind с разрешением конфликтов (стандартная утилита shadcn) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
