# Publication checklist

- [ ] Confirm ownership and distribution rights for all source files and dependencies.
- [x] Owner approved the MIT license for this cleaned copy; the LICENSE and package metadata now record MIT.
- [ ] Review all current source, configuration, and repository history for credentials or customer data; a ZIP snapshot does not include commit history.
- [ ] Set real contact details and legal notices only when intentionally deploying the website. Example contact destinations should not be used in production.
- [ ] Install dependencies and run `npm run typecheck` and `npm run build` in an appropriate environment. Test navigation, form validation, error states and reduced-motion behavior.
- [ ] Verify optional notification channels with a test account and check production rate-limiting and privacy requirements before deploying.
- [x] Omit the supplied five videos and older static landing-page archive from this release candidate. Publish any future media only if you have the necessary rights.
- [ ] Obtain final approval to publish. Create a new public repository from this reviewed snapshot only after approval; never publish a repository with unreviewed private history.
- [ ] Submit the Codex for Open Source application only after the owner approves submission and the public repository is available.

## Scope of this review

A static pattern scan of the supplied ZIP found no obvious common private-key, GitHub-token, OpenAI-key, Google-key, Telegram-token, AWS-key, JWT or Google Apps Script deployment URL patterns. The original `.env.example` had no populated values, and the Apps Script secret was a placeholder. Real contact details were replaced and portfolio media were omitted from this draft. Pattern scanning cannot establish the absence of every secret, and no dependency-backed build or runtime integration test was performed.
