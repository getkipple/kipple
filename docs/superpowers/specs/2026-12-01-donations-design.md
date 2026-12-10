# Donations: a "Support Kipple" link (short design)

Approved by Mikhail in the thread "Добавить донаты в Kipple", 2026-12-01.

## Intent

Kipple has no paid versions. People who find it useful should be able to give money, from the
places they already see: the site, the app and the public repository. Copy makes no promise
about the future ("free forever" is out: Mikhail, "останется таким - не факт").

## Goals, non-goals, anti-goals

- Goal: one "Support Kipple" link in the app (Settings, next to the version), the site (footer
  and one FAQ answer), the public README and GitHub's Sponsor button.
- Goal: services Mikhail picked: Ko-fi, GitHub Sponsors, Tribute (Telegram) and a T-Bank
  donation link. Tribute and T-Bank first on the Russian page, Ko-fi first on the English one.
- Non-goal: Telegram Stars through our own bot (Tribute already takes Stars), paid tiers, perks.
- Anti-goals: third-party scripts, widgets, iframes or embeds (privacy rule); nagging popups;
  wordy copy; promises about pricing.

## Approaches

1. **One support page on the site, everything else links to it (chosen).** getkipple.io/support/
   and /ru/support/ list the services. The app and README hold only that address, so adding or
   changing a service touches the site alone, and installed apps never point at a dead link.
2. Service links written into the app, README and site separately. Rejected: each change needs an
   app release, and older installs keep stale links.
3. Embedded donation widgets. Rejected by the privacy rule (third-party scripts).

## Design

- **kipple-site:** `support.mjs` holds the services (name, url per language order). A service with
  an empty url is not shown; with none set the page says links are coming. `copy.mjs` gets a
  `support` block (title, lead, button text) and a footer link "Support"/"Поддержать" in both
  languages, plus one FAQ item. The page is built with `subPage` and listed in `PUBLIC` (so it is
  in the sitemap). Plain `<a rel="noopener">` buttons.
- **kipple (app):** `supportUrl(lang)` returns `https://getkipple.io/support/` or
  `https://getkipple.io/ru/support/`; Settings shows a small link next to the version that opens it
  with `platform.openUrl` (already allowed by the opener capability). Strings in `ru.ts` and `en.ts`.
- **kipple (repo):** README section "Support" linking the page; `.github/FUNDING.yml` with
  `custom: https://getkipple.io/support/` (published to getkipple/kipple, `.github/workflows` is
  the only part of `.github` left out).
- **Changelog:** a `next` entry (donations are not in the 0.1.18 rebuild).
- **Docs:** none for now; add a line to /docs when the app change is released.

## Left to the builder

Exact wording (short, plain, both languages written natively), styling within the existing
`.legal`-style sub page and Settings footer.
