# Text notes as stickers: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Text-only notes render as a tinted sticker with their text large, in grid and masonry views.
**Architecture:** A pure helper decides whether a card is a sticker and what it shows; `CardView` renders a `.note-face` instead of the cover and heading; CSS in `App.css` paints it from existing tile tokens.
**Tech Stack:** React + TypeScript, Vitest, plain CSS.
**Spec:** `docs/superpowers/specs/2026-11-24-text-note-cards-design.md`

## Global Constraints
- No new UI strings; no new dependencies; reduced motion unaffected.
- Sensitive and unreadable cards never get the sticker.

## Review Focus
- Sensitive note (password) → today's tile, text not enlarged (test in Task 1).
- Text card with only whitespace → not a sticker (test in Task 1).
- Text card with an AI/edited title equal to the first line → no duplicate heading (test in Task 1).
- Selected sticker → selection colour still visible (manual screenshot, Task 2).
- Dark theme date contrast (manual screenshot, Task 2).

---

### Task 1: `noteFace(card)` helper

**Files:** Modify `src/components/CardView.tsx`; Test `src/components/CardView.test.ts`
**Produces:** `export function noteFace(card: Card): { title?: string; text: string } | undefined`

- [ ] Tests: text card → `{ text }` with the trimmed text; `sensitive: true` → undefined; whitespace-only → undefined; link card → undefined; `user.title` "Dentist" differing from first line → `{ title: "Dentist", text }`; title equal to first line → no `title`.
- [ ] Run `npx vitest run src/components/CardView.test.ts`: FAIL (not exported).
- [ ] Implement with `effectiveTitle`, `isUnreadable`.
- [ ] Run: PASS. Commit.

### Task 2: render and style the sticker

**Files:** Modify `src/components/CardView.tsx` (CardView: `note` class, `--h` style, `.note-face` in place of Cover + h3 in grid/masonry), `src/App.css` (`.card.note`, `.note-face`, clamps 7/10, meta-row tint, dark ink, selected override).
- [ ] `npx tsc --noEmit`, `npx vitest run`, `npm run build:web` pass.
- [ ] Screenshots on the demo: grid + masonry, RU light / EN dark, a selected sticker. Commit.
