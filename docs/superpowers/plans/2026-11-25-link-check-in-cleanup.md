# Link check in Cleanup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** move Link check from Overview into Cleanup as a pile row.
**Architecture:** `gonePile()` in `src/lib/cleanup.ts` builds a `Pile` (kind `gone`) from `linkCounts().broken`; `Cleanup.tsx` prepends it to the active piles and renders the before/none rows; Workspace passes the link props to Cleanup instead of Overview.
**Tech Stack:** React + TS, vitest.
**Spec:** docs/superpowers/specs/2026-11-25-link-check-in-cleanup-design.md

## Global Constraints
- All UI text in `src/i18n/ru.ts` and `en.ts`, written natively.
- Version freeze: changelog line stays under 0.1.18.
- Junk is an edit inside Kipple only.

## Review Focus
- Card in the gone pile changed on the board after "View": Undo must not override it (takeBack already handles; covered by existing tests).
- Check running while on Cleanup: button disabled, pile updates when results arrive (rev bump).
- Gone card already junk: not in pile (linkCounts skips junk) — test in Task 1.
- Removed cards: not in pile — test in Task 1.
- Web demo (no onCheckLinks): no row at all.

### Task 1: `gonePile`
**Files:** `src/lib/cleanup.ts`, `src/lib/cleanup.test.ts`
**Produces:** `PileKind` gains `"gone"`; `gonePile(cards: Card[], ids: number[]): Pile | undefined` → `{ key: "gone", kind: "gone", cards }` in `ids` order, skipping missing/removed; undefined when empty.
- [ ] Tests: builds pile from ids; skips removed/unknown ids; undefined for []; `decide(pile,"junk")` patches all ids with `{action:"junk"}`.
- [ ] Run, see fail; implement; run, pass; commit.

### Task 2: Cleanup UI + Overview removal
**Files:** `src/components/Cleanup.tsx`, `Overview.tsx`, `Workspace.tsx`, `App.css`, `src/i18n/{ru,en}.ts`, `scripts/changelog.mjs`
**Consumes:** `gonePile`, `linkCounts`.
- [ ] Cleanup props: `links?: ReturnType<typeof linkCounts>`, `checking?: boolean`, `onCheckLinks?: () => void`.
- [ ] ICONS.gone = "link"; title `T.cleanup.pile.gone`; hint built from counts; buttons junk/view/check again/later.
- [ ] Overview: delete `LinkCheck`, its props and `.link-check*` CSS; drop unused `linkCheck` strings.
- [ ] Changelog 0.1.18 line: link check now in Cleanup.
- [ ] `npx tsc --noEmit`, `npm test`, web smoke; screenshots; commit.
