"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { siteConfig, type PlanValue } from "@/config/site";
import { validateLead, type LeadErrors, type LeadResponse } from "@/lib/lead";
import { PLAN_EVENT } from "@/lib/plan";
import { Reveal } from "./ui/Reveal";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string; showContacts: boolean };

const inputBase =
  "w-full rounded-2xl border bg-bg/70 px-4 py-3.5 text-base text-fg placeholder:text-subtle transition-[border-color,box-shadow] duration-200 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/20";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-[#fca5a5]">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function ContactForm() {
  const { contact, contacts } = siteConfig;
  const [plan, setPlan] = useState<PlanValue>("");
  const [errors, setErrors] = useState<LeadErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const nameRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Выбор тарифа из карточек тарифов
  useEffect(() => {
    const onSelect = (e: Event) => {
      const value = (e as CustomEvent<PlanValue>).detail;
      setPlan(value);
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 500);
    };
    window.addEventListener(PLAN_EVENT, onSelect);
    return () => window.removeEventListener(PLAN_EVENT, onSelect);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "submitting") return;

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? ""),
      contact: String(fd.get("contact") ?? ""),
      plan: String(fd.get("plan") ?? ""),
      message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""), // honeypot
    };

    const { errors: clientErrors } = validateLead(payload);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      setStatus({ kind: "error", message: contact.errors.validation, showContacts: false });
      const first = Object.keys(clientErrors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as LeadResponse | null;

      if (res.ok && data?.ok) {
        setStatus({ kind: "success" });
        form.reset();
        setPlan("");
        setErrors({});
      } else if (data && !data.ok && data.code === "validation") {
        setErrors(data.errors ?? {});
        setStatus({ kind: "error", message: contact.errors.validation, showContacts: false });
      } else if (data && !data.ok && data.code === "not_configured") {
        setStatus({ kind: "error", message: contact.errors.notConfigured, showContacts: true });
      } else if (data && !data.ok && data.code === "rate_limited") {
        setStatus({ kind: "error", message: contact.errors.rateLimited, showContacts: false });
      } else {
        setStatus({ kind: "error", message: contact.errors.generic, showContacts: true });
      }
    } catch {
      setStatus({ kind: "error", message: contact.errors.generic, showContacts: true });
    }
    window.setTimeout(() => statusRef.current?.focus(), 50);
  }

  const submitting = status.kind === "submitting";
  const describe = (field: keyof LeadErrors) => (errors[field] ? `${field}-error` : undefined);
  const border = (field: keyof LeadErrors) => (errors[field] ? "border-[#f87171]/70" : "border-line-strong");

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative py-20 sm:py-28">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[32px] border border-line bg-gradient-to-br from-[#0f1730] via-[#0b101b] to-[#140f2a] p-6 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent/20 blur-[110px]" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-violet/20 blur-[110px]" aria-hidden="true" />

          <div className="relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_#3b82f6]" aria-hidden="true" />
                {contact.eyebrow}
              </p>
              <h2 id="contact-title" className="mt-4 text-balance text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-[46px]">
                {contact.title}
              </h2>
              <p className="mt-5 text-pretty leading-relaxed text-muted sm:text-lg">{contact.subtitle}</p>

              <div className="mt-10 flex flex-col gap-3">
                <a
                  href={contacts.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-white/[0.03] p-4 transition-[border-color,background-color] hover:border-accent/40 hover:bg-accent/[0.06]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-soft" aria-hidden="true">
                    <Send className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm text-subtle">Telegram</span>
                    <span className="font-semibold">{contacts.telegramLabel}</span>
                  </span>
                </a>
                <a
                  href={`mailto:${contacts.email}`}
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-white/[0.03] p-4 transition-[border-color,background-color] hover:border-accent/40 hover:bg-accent/[0.06]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/15 text-[#c4b5fd]" aria-hidden="true">
                    <Mail className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm text-subtle">E-mail</span>
                    <span className="break-all font-semibold">{contacts.email}</span>
                  </span>
                </a>
              </div>
            </Reveal>

            <Reveal index={1}>
              <form
                noValidate
                onSubmit={onSubmit}
                className="relative rounded-[24px] border border-line bg-surface/80 p-5 backdrop-blur-sm sm:p-8"
                aria-describedby="form-hint"
              >
                {/* Honeypot: скрыто от людей и скринридеров */}
                <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                  <label htmlFor="website">Не заполняйте это поле</label>
                  <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="lead-name" className="mb-2 block text-sm font-semibold">
                      {contact.fields.name.label} <span className="text-accent-soft" aria-hidden="true">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id="lead-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={contact.limits.name}
                      placeholder={contact.fields.name.placeholder}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={describe("name")}
                      className={`${inputBase} ${border("name")}`}
                    />
                    <FieldError id="name-error" message={errors.name} />
                  </div>
                  <div>
                    <label htmlFor="lead-contact" className="mb-2 block text-sm font-semibold">
                      {contact.fields.contact.label} <span className="text-accent-soft" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="lead-contact"
                      name="contact"
                      type="text"
                      autoComplete="on"
                      required
                      maxLength={contact.limits.contact}
                      placeholder={contact.fields.contact.placeholder}
                      aria-invalid={Boolean(errors.contact)}
                      aria-describedby={describe("contact")}
                      className={`${inputBase} ${border("contact")}`}
                    />
                    <FieldError id="contact-error" message={errors.contact} />
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="lead-plan" className="mb-2 block text-sm font-semibold">
                    {contact.fields.plan.label}
                  </label>
                  <div className="relative">
                    <select
                      id="lead-plan"
                      name="plan"
                      value={plan}
                      onChange={(e) => setPlan(e.target.value as PlanValue)}
                      aria-invalid={Boolean(errors.plan)}
                      aria-describedby={describe("plan")}
                      className={`${inputBase} ${border("plan")} appearance-none pr-12`}
                    >
                      {contact.planOptions.map((o) => (
                        <option key={o.value} value={o.value} className="bg-surface">
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <svg
                      className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <FieldError id="plan-error" message={errors.plan} />
                </div>

                <div className="mt-5">
                  <label htmlFor="lead-message" className="mb-2 block text-sm font-semibold">
                    {contact.fields.message.label} <span className="text-accent-soft" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="lead-message"
                    name="message"
                    rows={4}
                    required
                    maxLength={contact.limits.message}
                    placeholder={contact.fields.message.placeholder}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={describe("message")}
                    className={`${inputBase} ${border("message")} resize-y`}
                  />
                  <FieldError id="message-error" message={errors.message} />
                </div>

                <div className="mt-5">
                  <div className="flex items-start gap-3">
                    <input
                      id="lead-consent"
                      name="consent"
                      type="checkbox"
                      required
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={describe("consent")}
                      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-md accent-[#3B82F6]"
                    />
                    <label htmlFor="lead-consent" className="cursor-pointer text-sm leading-relaxed text-muted">
                      {contact.consentPrefix}{" "}
                      <Link href="/privacy" target="_blank" className="font-semibold text-accent-soft underline underline-offset-4 hover:text-fg">
                        {contact.consentLink}
                      </Link>
                    </label>
                  </div>
                  <FieldError id="consent-error" message={errors.consent} />
                </div>

                <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-7 py-4 text-base font-semibold text-white shadow-[0_14px_40px_-12px_rgb(59_130_246/0.9)] transition-[transform,background-color,opacity] duration-200 hover:-translate-y-0.5 hover:bg-[#4f8ff7] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        {contact.submitting}
                      </>
                    ) : (
                      <>
                        {contact.submit}
                        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                  <p id="form-hint" className="text-sm text-muted">
                    {contact.hint}
                  </p>
                </div>

                <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="outline-none">
                  {status.kind === "success" ? (
                    <p className="mt-6 flex gap-3 rounded-2xl border border-[#34d399]/30 bg-[#34d399]/10 p-4 text-sm leading-relaxed text-[#a7f3d0]">
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      {contact.success}
                    </p>
                  ) : null}
                  {status.kind === "error" ? (
                    <div className="mt-6 flex gap-3 rounded-2xl border border-[#f87171]/30 bg-[#f87171]/10 p-4 text-sm leading-relaxed text-[#fecaca]">
                      <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <p>
                        {status.message}
                        {status.showContacts ? (
                          <>
                            {" "}
                            <a href={contacts.telegramUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                              Telegram {contacts.telegramLabel}
                            </a>{" "}
                            или{" "}
                            <a href={`mailto:${contacts.email}`} className="font-semibold underline underline-offset-4">
                              {contacts.email}
                            </a>
                          </>
                        ) : null}
                      </p>
                    </div>
                  ) : null}
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
