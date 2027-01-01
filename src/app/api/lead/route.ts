import { NextResponse, type NextRequest } from "next/server";
import { siteConfig } from "@/config/site";
import { validateLead, validateMontage, type LeadResponse } from "@/lib/lead";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 10_000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;

/**
 * Простое ограничение частоты запросов в памяти процесса.
 * На serverless-платформах память не общая между экземплярами — для продакшена
 * при высокой нагрузке используйте внешнее хранилище (например, Redis).
 */
const hits = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > RATE_MAX;
}

function json(body: LeadResponse, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Убираем управляющие символы — сообщение уходит как обычный текст без разметки */
function clean(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

const WORK_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  siteConfig.montage.form.workTypes.map((w) => [w.value, w.label]),
);

const PLAN_LABELS: Record<string, string> = Object.fromEntries(
  siteConfig.contact.planOptions.map((o) => [o.value, o.label]),
);

export async function POST(req: NextRequest) {
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return json({ ok: false, code: "validation" }, 413);
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) return json({ ok: false, code: "validation" }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, code: "validation" }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ ok: false, code: "validation" }, 400);
  }

  const input = body as Record<string, unknown>;

  // Honeypot: боты заполняют скрытое поле. Отвечаем нейтрально и ничего не отправляем.
  if (typeof input.website === "string" && input.website.trim() !== "") {
    return json({ ok: true }, 200);
  }

  // Два типа заявок: общая (форма внизу страницы) и на видеомонтаж (блок «Видеомонтаж»)
  let lead: CleanLead;
  if (input.kind === "montage") {
    const { data, errors } = validateMontage(input);
    if (!data) return json({ ok: false, code: "validation", errors }, 422);
    const message = clean(data.message);
    lead = {
      title: `🎬 Заявка на видеомонтаж — ${siteConfig.brand.name}`,
      source: `${siteConfig.brand.name} · Видеомонтаж`,
      name: clean(data.name),
      contact: clean(data.contact),
      planLabel: "Вид работ",
      plan: WORK_TYPE_LABELS[data.workType] ?? data.workType,
      message: data.link ? `${message}\n\nИсходники / пример: ${clean(data.link)}` : message,
    };
  } else {
    const { data, errors } = validateLead(input);
    if (!data) return json({ ok: false, code: "validation", errors }, 422);
    lead = {
      title: `Новая заявка с сайта ${siteConfig.brand.name}`,
      source: siteConfig.brand.name,
      name: clean(data.name),
      contact: clean(data.contact),
      planLabel: "Тариф",
      plan: PLAN_LABELS[data.plan] ?? "не выбран",
      message: clean(data.message),
    };
  }

  // Каналы доставки: подключаются переменными окружения, можно использовать любой из них или оба
  const channels: { name: string; send: (lead: CleanLead) => Promise<void> }[] = [];
  if (process.env.GOOGLE_SCRIPT_URL && process.env.LEAD_WEBHOOK_SECRET) {
    channels.push({ name: "google", send: sendToGoogle });
  }
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    channels.push({ name: "telegram", send: sendToTelegram });
  }
  if (channels.length === 0) {
    return json({ ok: false, code: "not_configured" }, 503);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  if (isRateLimited(ip)) {
    return json({ ok: false, code: "rate_limited" }, 429);
  }

  const results = await Promise.allSettled(channels.map((c) => c.send(lead)));
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(`[lead] ${channels[i].name} delivery failed:`, r.reason instanceof Error ? r.reason.message : "unknown");
    }
  });

  // Заявка считается принятой, если дошла хотя бы до одного канала
  if (!results.some((r) => r.status === "fulfilled")) {
    return json({ ok: false, code: "error" }, 502);
  }
  return json({ ok: true }, 200);
}

type CleanLead = {
  /** Заголовок сообщения в Telegram */
  title: string;
  /** Колонка «Источник» в Google Таблице */
  source: string;
  name: string;
  contact: string;
  /** Подпись к полю plan в Telegram: «Тариф» или «Вид работ» */
  planLabel: string;
  /** Тариф или вид работ */
  plan: string;
  message: string;
};

/** Google Apps Script: записывает строку в Google Таблицу и отправляет письмо на e-mail */
async function sendToGoogle(lead: CleanLead) {
  const res = await fetch(process.env.GOOGLE_SCRIPT_URL as string, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret: process.env.LEAD_WEBHOOK_SECRET,
      source: lead.source,
      name: lead.name,
      contact: lead.contact,
      plan: lead.plan,
      message: lead.message,
    }),
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!res.ok || !data?.ok) {
    throw new Error(`Google Script responded ${res.status}${data?.error ? `: ${data.error}` : ""}`);
  }
}

/** Telegram: сообщение обычным текстом (parse_mode не указан — разметка не интерпретируется) */
async function sendToTelegram(lead: CleanLead) {
  const text = [
    lead.title,
    "",
    `Имя: ${lead.name}`,
    `Контакт: ${lead.contact}`,
    `${lead.planLabel}: ${lead.plan}`,
    "",
    "Задача:",
    lead.message,
  ].join("\n");

  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Telegram API responded ${res.status}`);
}
