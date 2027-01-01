import { siteConfig } from "@/config/site";

/** gradientId должен быть уникальным на странице (логотип есть в шапке и футере) */
export function Logo({ gradientId = "logo-g" }: { gradientId?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#60A5FA" />
            <stop offset="1" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="15" fill="none" stroke={`url(#${gradientId})`} strokeWidth="1.5" opacity="0.6" />
        <path
          d="M9 22V10l14 12V10"
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="10" r="2.2" fill="#F8FAFC" />
        <circle cx="23" cy="22" r="2.2" fill="#F8FAFC" />
      </svg>
      <span className="text-[17px] font-extrabold tracking-[0.14em] text-fg">{siteConfig.brand.name}</span>
    </span>
  );
}
