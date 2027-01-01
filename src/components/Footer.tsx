import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Logo } from "./Logo";

export function Footer() {
  const { brand, nav, contacts, legal, footer } = siteConfig;

  return (
    <footer className="border-t border-line py-14">
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo gradientId="logo-footer" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{footer.note}</p>
          </div>
          <nav aria-label="Навигация в подвале">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-subtle">Разделы</p>
            <ul className="mt-4 space-y-2.5">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-sm text-muted transition-colors hover:text-fg">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-subtle">Контакты</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href={contacts.telegramUrl} target="_blank" rel="noopener noreferrer" className="text-muted transition-colors hover:text-fg">
                  Telegram: {contacts.telegramLabel}
                </a>
              </li>
              <li>
                <a href={`mailto:${contacts.email}`} className="break-all text-muted transition-colors hover:text-fg">
                  {contacts.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs leading-relaxed text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {brand.name}. {legal.operatorName}, {legal.operatorId}
          </p>
          <Link href="/privacy" className="transition-colors hover:text-fg">
            {footer.privacy}
          </Link>
        </div>
      </div>
    </footer>
  );
}
