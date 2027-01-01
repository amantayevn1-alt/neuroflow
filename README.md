# NEUROFLOW — AI automation studio website

NEUROFLOW is a configurable Russian-language website template for a small AI automation and creative services studio. This release candidate contains the existing Next.js application and its lead-intake integration, not the AI agents or automation products advertised by the site.

## Features

- Next.js App Router, TypeScript, Tailwind CSS, Motion and React Three Fiber.
- Responsive service, pricing, FAQ, and contact sections; accessible forms and reduced-motion support.
- Reusable lead validation, honeypot, per-process rate limiting, and server-side handling.
- Optional Google Apps Script integration for logging enquiries to Google Sheets and email notifications.
- Optional Telegram notifications; all integration credentials are read on the server.
- A reusable video showcase component; no demonstration videos are distributed in this draft.

## Local development

Requires Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. For type checking and a production build:

```bash
npm run typecheck
npm run build
npm run start
```

## Optional integrations

Copy `.env.example` to `.env.local` and set only the integrations you intend to enable. Do not commit real tokens, secrets, webhook URLs or customer data. The form reports a configuration error when no integration is enabled.

- Google Sheets and email: deploy `integrations/google-apps-script/Code.gs` with your own secret and set `GOOGLE_SCRIPT_URL` and `LEAD_WEBHOOK_SECRET`.
- Telegram: set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` to your own bot and chat.

See [Russian setup instructions](НАСТРОЙКА-ЗАЯВОК.md) and [Russian documentation](README.ru.md).

## Configuration

Edit `src/config/site.ts` to configure site copy, contacts, service plans, and legal details. This draft uses invalid example contact destinations and a privacy-policy template, not production-ready legal information. For the video showcase, place only media you have permission to distribute in `public/showreel/` and add entries to `montage.videos`.

## Release status

This is a publication-review candidate derived from the supplied project archive. The owner has approved the MIT License for this cleaned source copy. It has not been published; review the remaining release checks before creating a public repository. No claims are made about adoption, downloads, contributors, or deployed integrations.

See [release checklist](RELEASE_CHECKLIST.md) for the checks still needed.

## License

The project’s own source and documentation in this cleaned copy are licensed under the [MIT License](LICENSE), copyright 2027 Nartay Amantayev. Third-party dependencies remain subject to their respective licenses. This notice does not grant rights to any removed portfolio videos or older landing-page archive. `package.json` remains `private: true` to prevent accidental npm publication; this does not prevent sharing the source through a separate GitHub repository.
