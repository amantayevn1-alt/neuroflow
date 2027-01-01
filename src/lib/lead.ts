import { PLAN_VALUES, siteConfig, type PlanValue } from "@/config/site";

export type LeadInput = {
  name: string;
  contact: string;
  plan: PlanValue;
  message: string;
  consent: boolean;
};

export type LeadField = keyof LeadInput;
export type LeadErrors = Partial<Record<LeadField, string>>;

const { limits } = siteConfig.contact;

/** Общая валидация — используется и в браузере, и на сервере */
export function validateLead(input: Partial<Record<LeadField, unknown>>): {
  data: LeadInput | null;
  errors: LeadErrors;
} {
  const errors: LeadErrors = {};

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const contact = typeof input.contact === "string" ? input.contact.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const plan = typeof input.plan === "string" ? input.plan : "";
  const consent = input.consent === true;

  if (name.length < 2) errors.name = "Укажите имя";
  else if (name.length > limits.name) errors.name = `Не больше ${limits.name} символов`;

  if (contact.length < 3) errors.contact = "Укажите Telegram, телефон или e-mail";
  else if (contact.length > limits.contact) errors.contact = `Не больше ${limits.contact} символов`;

  if (message.length < 10) errors.message = "Опишите задачу хотя бы в паре предложений";
  else if (message.length > limits.message) errors.message = `Не больше ${limits.message} символов`;

  if (!(PLAN_VALUES as readonly string[]).includes(plan)) errors.plan = "Выберите вариант из списка";

  if (!consent) errors.consent = "Нужно согласие на обработку данных";

  if (Object.keys(errors).length > 0) return { data: null, errors };
  return { data: { name, contact, message, plan: plan as PlanValue, consent }, errors };
}

/* ---------- Заявка на видеомонтаж ---------- */

export type MontageInput = {
  name: string;
  contact: string;
  workType: string;
  link: string;
  message: string;
  consent: boolean;
};
export type MontageField = keyof MontageInput;
export type MontageErrors = Partial<Record<MontageField, string>>;

const WORK_TYPES = siteConfig.montage.form.workTypes.map((w) => w.value as string);
const LINK_MAX = 500;

export function validateMontage(input: Partial<Record<MontageField, unknown>>): {
  data: MontageInput | null;
  errors: MontageErrors;
} {
  const errors: MontageErrors = {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = str(input.name);
  const contact = str(input.contact);
  const workType = str(input.workType);
  const link = str(input.link);
  const message = str(input.message);
  const consent = input.consent === true;

  if (name.length < 2) errors.name = "Укажите имя";
  else if (name.length > limits.name) errors.name = `Не больше ${limits.name} символов`;

  if (contact.length < 3) errors.contact = "Укажите Telegram, телефон или e-mail";
  else if (contact.length > limits.contact) errors.contact = `Не больше ${limits.contact} символов`;

  if (!WORK_TYPES.includes(workType)) errors.workType = "Выберите вариант из списка";

  if (link.length > LINK_MAX) errors.link = `Не больше ${LINK_MAX} символов`;

  if (message.length < 10) errors.message = "Опишите задачу хотя бы в паре предложений";
  else if (message.length > limits.message) errors.message = `Не больше ${limits.message} символов`;

  if (!consent) errors.consent = "Нужно согласие на обработку данных";

  if (Object.keys(errors).length > 0) return { data: null, errors };
  return { data: { name, contact, workType, link, message, consent }, errors };
}

export type LeadResponse =
  | { ok: true }
  | {
      ok: false;
      code: "validation" | "not_configured" | "rate_limited" | "error";
      errors?: LeadErrors | MontageErrors;
    };
