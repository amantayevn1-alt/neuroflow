"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Clapperboard, ExternalLink, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";
import { validateMontage, type LeadResponse, type MontageErrors } from "@/lib/lead";
import { Reveal } from "./ui/Reveal";
import { VideoRing } from "./VideoRing";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string; showContacts: boolean };

const inputBase =
  "w-full rounded-2xl border bg-bg/70 px-4 py-3.5 text-base text-fg placeholder:text-subtle transition-[border-color,box-shadow] duration-200 focus:border-violet focus:outline-none focus:ring-4 focus:ring-violet/20";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-[#fca5a5]">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function MontageSection() {
  const { montage, contact, contacts } = siteConfig;
  const { form, offer } = montage;
  const [errors, setErrors] = useState<MontageErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const statusRef = useRef<HTMLDivElement>(null);

  const portfolioHref = montage.portfolioUrl || "#showreel";
  const portfolioExternal = Boolean(montage.portfolioUrl);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "submitting") return;
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const payload = {
      kind: "montage",
      name: String(fd.get("name") ?? ""),
      contact: String(fd.get("contact") ?? ""),
      workType: String(fd.get("workType") ?? ""),
      link: String(fd.get("link") ?? ""),
      message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""), // honeypot
    };

    const { errors: clientErrors } = validateMontage(payload);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      setStatus({ kind: "error", message: contact.errors.validation, showContacts: false });
      formEl.querySelector<HTMLElement>(`[name="${Object.keys(clientErrors)[0]}"]`)?.focus();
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
        formEl.reset();
        setErrors({});
      } else if (data && !data.ok && data.code === "validation") {
        setErrors((data.errors as MontageErrors) ?? {});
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
  const describe = (f: keyof MontageErrors) => (errors[f] ? `montage-${f}-error` : undefined);
  const border = (f: keyof MontageErrors) => (errors[f] ? "border-[#f87171]/70" : "border-line-strong");

  return (
    <section id="montage" aria-labelledby="montage-title" className="relative overflow-hidden py-20 sm:py-28">
      <div
        className="pointer-events-none absolute left-1/2 top-[30%] h-[520px] w-[min(1100px,100%)] -translate-x-1/2 rounded-full bg-violet/12 blur-[130px]"
        aria-hidden="true"
      />

      {/* Заголовок, описание, кнопки */}
      <div className="container-page relative">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_12px_#8b5cf6]" aria-hidden="true" />
            {montage.eyebrow}
          </p>
          <h2 id="montage-title" className="mt-4 text-balance text-3xl font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
            {montage.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-pretty leading-relaxed text-muted sm:text-lg">{montage.subtitle}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={portfolioHref}
              {...(portfolioExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-white/[0.04] px-7 py-4 font-semibold text-fg transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5 hover:border-violet/50 hover:bg-violet/10"
            >
              {montage.portfolioCta}
              <ExternalLink className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
            <a
              href="#montage-form"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet px-7 py-4 font-semibold text-white shadow-[0_14px_40px_-14px_rgb(139_92_246/0.9)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_-12px_rgb(139_92_246/1)]"
            >
              {montage.orderCta}
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>

      {/* 3D-кольцо роликов — на всю ширину */}
      <Reveal className="relative mx-auto mt-10 max-w-[1400px] sm:mt-14" y={32}>
        <div id="showreel" className="scroll-mt-24">
          {montage.videos.length > 0 ? (
            <VideoRing videos={[...montage.videos]} hint={montage.ringHint} />
          ) : (
            <p className="container-page rounded-2xl border border-line-strong py-8 text-center text-muted">
              Здесь появится портфолио после добавления разрешённых к публикации видеоматериалов.
            </p>
          )}
        </div>
      </Reveal>

      {/* Оффер + заявка */}
      <div id="montage-form" className="container-page relative mt-16 grid scroll-mt-24 gap-6 lg:mt-20 lg:grid-cols-[0.95fr_1.05fr]">
        <Reveal className="h-full">
          <div className="gradient-border h-full shadow-[0_0_60px_-14px_rgb(139_92_246/0.45)]">
            <div className="relative h-full overflow-hidden rounded-[27px] bg-[#0f0d22] p-7 sm:p-10">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet/25 blur-[80px]" aria-hidden="true" />
              <span className="relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {offer.badge}
              </span>
              <h3 className="relative mt-6 text-balance text-2xl font-bold leading-tight tracking-tight sm:text-[32px]">{offer.title}</h3>
              <p className="relative mt-4 leading-relaxed text-muted">{offer.text}</p>
              <ul className="relative mt-8 grid gap-3">
                {offer.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] leading-snug text-[#d4d8e8]">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-violet/15 text-[#c4b5fd]" aria-hidden="true">
                      <Clapperboard className="h-3.5 w-3.5" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal index={1}>
          <form
            noValidate
            onSubmit={onSubmit}
            aria-labelledby="montage-form-title"
            className="relative rounded-[24px] border border-line bg-surface/80 p-5 backdrop-blur-sm sm:p-8"
          >
            <h3 id="montage-form-title" className="text-xl font-bold tracking-tight sm:text-2xl">
              {form.title}
            </h3>
            <p className="mt-2 text-sm text-muted">{form.subtitle}</p>

            {/* Honeypot: скрыто от людей и скринридеров */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="montage-website">Не заполняйте это поле</label>
              <input id="montage-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="montage-name" className="mb-2 block text-sm font-semibold">
                  {contact.fields.name.label} <span className="text-[#c4b5fd]" aria-hidden="true">*</span>
                </label>
                <input
                  id="montage-name"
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
                <FieldError id="montage-name-error" message={errors.name} />
              </div>
              <div>
                <label htmlFor="montage-contact" className="mb-2 block text-sm font-semibold">
                  {contact.fields.contact.label} <span className="text-[#c4b5fd]" aria-hidden="true">*</span>
                </label>
                <input
                  id="montage-contact"
                  name="contact"
                  type="text"
                  required
                  maxLength={contact.limits.contact}
                  placeholder={contact.fields.contact.placeholder}
                  aria-invalid={Boolean(errors.contact)}
                  aria-describedby={describe("contact")}
                  className={`${inputBase} ${border("contact")}`}
                />
                <FieldError id="montage-contact-error" message={errors.contact} />
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="montage-workType" className="mb-2 block text-sm font-semibold">
                {form.workTypeLabel}
              </label>
              <div className="relative">
                <select
                  id="montage-workType"
                  name="workType"
                  defaultValue={form.workTypes[0].value}
                  aria-invalid={Boolean(errors.workType)}
                  aria-describedby={describe("workType")}
                  className={`${inputBase} ${border("workType")} appearance-none pr-12`}
                >
                  {form.workTypes.map((w) => (
                    <option key={w.value} value={w.value} className="bg-surface">
                      {w.label}
                    </option>
                  ))}
                </select>
                <svg className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <FieldError id="montage-workType-error" message={errors.workType} />
            </div>

            <div className="mt-5">
              <label htmlFor="montage-link" className="mb-2 block text-sm font-semibold">
                {form.linkLabel}
              </label>
              <input
                id="montage-link"
                name="link"
                type="text"
                inputMode="url"
                maxLength={500}
                placeholder={form.linkPlaceholder}
                aria-invalid={Boolean(errors.link)}
                aria-describedby={describe("link")}
                className={`${inputBase} ${border("link")}`}
              />
              <FieldError id="montage-link-error" message={errors.link} />
            </div>

            <div className="mt-5">
              <label htmlFor="montage-message" className="mb-2 block text-sm font-semibold">
                {contact.fields.message.label} <span className="text-[#c4b5fd]" aria-hidden="true">*</span>
              </label>
              <textarea
                id="montage-message"
                name="message"
                rows={4}
                required
                maxLength={contact.limits.message}
                placeholder={form.messagePlaceholder}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={describe("message")}
                className={`${inputBase} ${border("message")} resize-y`}
              />
              <FieldError id="montage-message-error" message={errors.message} />
            </div>

            <div className="mt-5">
              <div className="flex items-start gap-3">
                <input
                  id="montage-consent"
                  name="consent"
                  type="checkbox"
                  required
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={describe("consent")}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-md accent-[#8B5CF6]"
                />
                <label htmlFor="montage-consent" className="cursor-pointer text-sm leading-relaxed text-muted">
                  {contact.consentPrefix}{" "}
                  <Link href="/privacy" target="_blank" className="font-semibold text-[#c4b5fd] underline underline-offset-4 hover:text-fg">
                    {contact.consentLink}
                  </Link>
                </label>
              </div>
              <FieldError id="montage-consent-error" message={errors.consent} />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-violet px-7 py-4 text-base font-semibold text-white shadow-[0_14px_40px_-14px_rgb(139_92_246/0.9)] transition-[transform,opacity] duration-200 hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  {contact.submitting}
                </>
              ) : (
                <>
                  {form.submit}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </>
              )}
            </button>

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
    </section>
  );
}
