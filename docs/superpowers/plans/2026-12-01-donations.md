# Donations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Support Kipple" link in the app, site, README and GitHub, all leading to one support page on getkipple.io.

**Architecture:** The site (khainpain/kipple-site) gets /support/ and /ru/support/ listing donation services from one config; the app and repo only know that page's address.

**Tech Stack:** kipple-site: plain Node ESM build (`build.mjs`, `copy.mjs`), `node --test`. kipple: React + TS, vitest.

**Spec:** `docs/superpowers/specs/2026-12-01-donations-design.md` (kipple repo)

## Global Constraints

- Outbound links only: no third-party scripts, widgets, iframes, images from donation services.
- No promises about the future ("free forever" and the like) in any copy.
- Every string in English and Russian, written natively; short and plain.
- Russian page order: Tribute, T-Bank, Ko-fi, GitHub Sponsors. English: Ko-fi, GitHub Sponsors, Tribute, T-Bank.
- A service without a URL is not shown. URLs are empty until Mikhail sends them.
- Changelog entry under `ver: "next"`, not 0.1.18.

## Review Focus

- No service URLs set yet: the page must still render (a "links coming soon" line), no empty `href`, no "undefined".
- A service URL that is not https: refuse at build time (throw), never render it.
- The footer link must appear on every page in both languages, pointing to the page's own language.
- App in Russian must open /ru/support/, in English /support/.
- Settings narrow (phone) layout: the link next to the version must not overflow.

---

### Task 1: Site support page (kipple-site)

**Files:**
- Create: `support.mjs`, `test/support.test.mjs`
- Modify: `copy.mjs` (en + ru: `support` block, footer link `["Support", "support"]` / `["Поддержать", "support"]`, one FAQ item), `build.mjs` (`supportPage`, `PUBLIC` entry, footer link resolves `support` like `privacy`/`docs`, landing `text` excludes `support`), `llms.mjs` only if it lists pages (add the page).

**Interfaces:**
- Produces: `SERVICES: Array<{ id: "kofi"|"sponsors"|"tribute"|"tbank", name: {en,ru}, url: string }>` and `servicesFor(lang: "en"|"ru", services = SERVICES): Array<{id, name, url}>` (ordered per language, empty url dropped, non-https url throws).

- [ ] **Step 1: failing tests** in `test/support.test.mjs`: `servicesFor` orders RU Tribute→T-Bank→Ko-fi→Sponsors and EN Ko-fi→Sponsors→Tribute→T-Bank when all have urls; drops empty urls; throws on `http://` url; both `en.support` and `ru.support` have non-empty `title`, `lead`, `soon`; both footers contain a `support` link; copy has no "forever"/"навсегда".
- [ ] **Step 2:** `npm test` → new tests fail.
- [ ] **Step 3:** implement `support.mjs`, copy, `supportPage(c, css)` via `subPage(c, css, "support/", …)` reusing `.legal` styles; buttons are `<a class="btn" href rel="noopener" target="_blank">`.
- [ ] **Step 4:** `npm test && npm run build` pass; `dist/support/index.html` and `dist/ru/support/index.html` exist, contain the soon line, no `href=""`.
- [ ] **Step 5:** commit.

### Task 2: App link in Settings (kipple)

**Files:**
- Create: `src/lib/support.ts`, `src/lib/support.test.ts`
- Modify: `src/components/Settings.tsx` (next to `.s2-version`), `src/components/Settings.css`, `src/i18n/ru.ts`, `src/i18n/en.ts` (`settings.support`), `scripts/changelog.mjs` (`next` entry).

**Interfaces:**
- Produces: `supportUrl(lang: Lang): string` → `"https://getkipple.io/support/"` | `"https://getkipple.io/ru/support/"`.

- [ ] **Step 1: failing test** `supportUrl("en")` and `supportUrl("ru")` return the exact URLs above.
- [ ] **Step 2:** `npx vitest run src/lib/support.test.ts` fails.
- [ ] **Step 3:** implement; Settings shows `<a href={url} onClick={preventDefault + platform.openUrl(url)}>{L.support}</a>` beside the version (muted, small, same style as version; underline on hover).
- [ ] **Step 4:** `npx vitest run`, `npx tsc --noEmit`, `npm run build`, `npm run build:web` pass.
- [ ] **Step 5:** commit.

### Task 3: README and FUNDING.yml (kipple)

**Files:** Modify `README.md` (short "Support" section with the link); Create `.github/FUNDING.yml` with `custom: ["https://getkipple.io/support/"]`.

- [ ] **Step 1:** check `.publicignore` leaves `.github/FUNDING.yml` in the public snapshot (`git ls-files` + pathspec), commit.
