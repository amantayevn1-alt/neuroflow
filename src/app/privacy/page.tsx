import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Политика конфиденциальности — ${siteConfig.brand.name}`,
  description: `Как ${siteConfig.brand.name} обрабатывает данные, отправленные через форму заявки.`,
  alternates: { canonical: "/privacy" },
};

/**
 * ШАБЛОН политики. Перед публикацией заполните юридические данные в src/config/site.ts
 * и согласуйте текст с юристом с учётом применимого законодательства.
 */
export default function PrivacyPage() {
  const { brand, legal } = siteConfig;

  const sections = [
    {
      title: "1. Кто обрабатывает данные",
      body: [
        `Оператор персональных данных: ${legal.operatorName}, ${legal.operatorId}, адрес: ${legal.operatorAddress}.`,
        `По вопросам обработки данных: ${legal.privacyEmail}.`,
      ],
    },
    {
      title: "2. Какие данные мы получаем",
      body: [
        "Через форму заявки: имя, контакт для связи (Telegram, телефон или e-mail), выбранный тариф и описание задачи.",
        "Мы не просим указывать в форме пароли, платёжные данные и иную чувствительную информацию.",
      ],
    },
    {
      title: "3. Зачем мы используем данные",
      body: [
        "Чтобы связаться с вами, уточнить задачу и подготовить предложение по проекту.",
        "Данные не используются для рассылок без вашего отдельного согласия.",
      ],
    },
    {
      title: "4. Где обрабатываются данные",
      body: [
        "Заявка сохраняется в Google Таблице и приходит уведомлением на рабочую электронную почту. Доступ к ним есть только у тех, кто обрабатывает заявки.",
        "Хостинг сайта и сервисы, используемые для обработки заявок (в том числе Google), могут располагаться за пределами вашей страны.",
      ],
    },
    {
      title: "5. Сроки хранения и ваши права",
      body: [
        "Мы храним данные заявки столько, сколько необходимо для обсуждения и выполнения проекта, либо до отзыва согласия.",
        `Вы можете запросить сведения о своих данных, их исправление или удаление, а также отозвать согласие, написав на ${legal.privacyEmail}.`,
      ],
    },
  ];

  return (
    <main id="main" className="container-page max-w-3xl py-16 sm:py-24">
      <Link href="/" className="inline-flex items-center gap-2 rounded-full text-sm font-semibold text-accent-soft hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        На главную
      </Link>
      <h1 className="mt-8 text-3xl font-bold tracking-tight sm:text-5xl">Политика конфиденциальности</h1>
      <p className="mt-4 text-muted">
        {brand.name}. Редакция от {legal.policyUpdated}.
      </p>
      <div className="mt-12 space-y-10">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl font-bold">{s.title}</h2>
            {s.body.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
