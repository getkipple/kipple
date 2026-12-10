# Plan: Settings "Support" section

1. TDD `settingsSections`: "support" is always last. Make it pass.
2. TDD `donateServices(lang)`: RU tribute→kofi, EN kofi→tribute, https only; constants for the
   Telegram channel, GitHub repo, site and email.
3. i18n `settings.secSupport` and `settings.supportPage.*` in ru.ts and en.ts (ты in RU).
4. Settings.tsx: SECTION entry `support` (heart), `<Panel id="support">` with hero, donate block,
   three cards, bug line; drop the `.s2-support` footer link (keep version).
5. Settings.css: `.s2-thanks`, `.s2-give`, `.s2-cards`, `.s2-bug`; concentric radii; phone stack;
   reduced motion unaffected (no animation).
6. e2e: replace the footer-link test with one that opens the section and checks the links.
7. Changelog "next" line (en/ru) replaces the footer-link line if present.
8. Verify: vitest, tsc, build, build:web, web smoke; screenshots light/dark/phone; reviewers
   (react-reviewer, security-reviewer, silent-failure-hunter); i18n-sync.
