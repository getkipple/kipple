# Cleanup banner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a drawn cleanup banner at the top of the Overview that opens Cleanup.
**Architecture:** Strings in `T.overview.hero*`; a `CleanupBanner` component in `Overview.tsx` fed by a new `cleanupLeft` prop from `Workspace.tsx`; picture in `src/assets/cleanup-hero.webp` imported through Vite.
**Tech Stack:** React, TypeScript, Vite, vitest, Playwright.
**Spec:** docs/superpowers/specs/2026-11-25-cleanup-banner-design.md

## Global Constraints
- Copy exactly as in the spec, both languages, through `T`.
- No network for the picture; `alt=""`.
- Banner absent when `cleanupLeft === 0`.

## Review Focus
- 1, 2, 5, 21 cards: Russian verb and noun agree (test in Task 1).
- Narrow window: picture hidden, text not covered (checked by screenshot).
- Dark theme: no light box around the picture (checked by screenshot).
- Overview with no sections at all but piles left: banner still shows (Task 2 renders it before the empty state check).
- Smoke test must stay read-only: it only clicks the button and checks the Cleanup heading (Task 3).

---

### Task 1: Strings
**Files:** Modify `src/i18n/ru.ts`, `src/i18n/en.ts` (overview block). Test: `src/i18n/hero.test.ts`.
**Produces:** `T.overview.heroTitle(n: number): string`, `heroText: string`, `heroAction: string`.
- [ ] Test: ru.heroTitle(1) === "1 карточка ещё лежит кучей"; (2) "2 карточки ещё лежат кучей"; (5) "5 карточек ещё лежат кучей"; (21) "21 карточка ещё лежит кучей"; en.heroTitle(1) "1 card is still in a heap", (72) "72 cards are still in a heap"; heroText/heroAction equal the spec copy.
- [ ] Run, see it fail; add the keys; run, see it pass; commit.

### Task 2: Banner
**Files:** Create `src/assets/cleanup-hero.webp`; modify `src/components/Overview.tsx`, `src/components/Workspace.tsx`, `src/App.css`.
**Consumes:** Task 1 keys. **Produces:** Overview prop `cleanupLeft: number`.
- [ ] `CleanupBanner({ count, onGo })` renders `<section class="cleanup-banner" aria-labelledby>` with h2, p, button, img; Overview renders it first when `cleanupLeft > 0`; button calls `onScope({ kind: "cleanup" })`. Workspace passes its existing `cleanupLeft`.
- [ ] CSS: panel with `--line` border, 24px radius; warm panel colours in both themes; picture absolutely right, hidden under 900px.
- [ ] `npx tsc --noEmit` clean; screenshots light/dark/narrow look right; commit.

### Task 3: Smoke test
**Files:** Modify `e2e/smoke.e2e.ts`.
- [ ] Test "the overview's cleanup banner opens Cleanup": on the Overview, the button named `ui(d => d.overview.heroAction)` is visible (skip if absent outside the sample library); click it; heading level 1 `ui(d => d.cleanup.title)` is visible.
- [ ] Run `npx playwright test --project=web -g "cleanup banner"`: fails before Task 2 is wired, passes after; commit.
