# Nested corner radii Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** inner corners follow the concentric rule in the four places that break it.
**Architecture:** plain CSS edits; a vitest test reads the CSS and checks each pair against the rule.
**Tech Stack:** CSS, vitest.
**Spec:** `docs/superpowers/specs/2026-12-04-nested-radii-design.md`

## Global Constraints
- Rule: inner = max(outer − gap, outer / 2); for gap > outer / 2 blend linearly to the element's own radius, fully at gap = 2 × outer.
- No new tokens, no other visual changes; subtle focus states stay as they are.

## Review Focus
- `.select-menu` / `.sort-menu` / `.status-menu` items must not keep their own 7 px override (test checks the computed rule per selector).
- `.ha` in list view (card radius 10, inset 8 → 5)? List cards use `.card.view-list` radius 10: max(2, 5) = 5. Check whether hover actions sit in the corner there.

### Task 1: Test + CSS + CLAUDE.md
**Files:** Create `src/radii.test.ts`; modify `src/App.css`, `src/components/Welcome.css`, `src/components/Settings.css`, `CLAUDE.md` (UI taste line).
- [ ] Write `src/radii.test.ts`: `concentric(outer, gap, own)` per the rule; for each pair read the last `border-radius` of the selector from the CSS file and expect it to equal `Math.round(concentric(...))`.
- [ ] Run `npx vitest run src/radii.test.ts`: FAIL on the four pairs.
- [ ] Edit the CSS values from the spec table; remove the 7 px overrides in `.select-menu button` and `.sort-menu button`.
- [ ] Run the test: PASS. Full `npm test`, `npx tsc --noEmit`, `npm run build:web`.
- [ ] Screenshots before/after, light and dark (menu, card hover, settings key field, sign-in eye).
- [ ] Commit.
