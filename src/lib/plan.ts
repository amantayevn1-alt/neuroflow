import type { PlanValue } from "@/config/site";

export const PLAN_EVENT = "neuroflow:select-plan";

/** Выбирает пакет в форме заявки и прокручивает к ней */
export function selectPlan(value: PlanValue) {
  window.dispatchEvent(new CustomEvent<PlanValue>(PLAN_EVENT, { detail: value }));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("contact")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
