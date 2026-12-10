# Nested corner radii (concentric corners)

**Why:** an element sitting in the corner of a rounded container looks off when its own corner is as round as the container's. The rule (from the Ariakit reel Mikhail approved, 2026-12-03): inner radius = outer radius − border − padding, never below half the outer radius; with a larger gap the inner element drifts back to its own radius, fully at gap = 2 × outer radius.

**Goal:** apply the rule where Kipple nests a rounded element in a rounded corner; write it down in CLAUDE.md (UI taste) so new UI follows it. Polish, not a feature (MVP freeze ok).

**Non-goals:** no new radius tokens, no redesign; elements that are not in a corner of a rounded container (cover below a header, badges on a cover) stay as they are.

## Approaches
1. **Fix the few nested pairs by hand in CSS, pin them in a test** (chosen): smallest change, the test keeps the numbers from drifting back.
2. A CSS custom property per container (`--inner-radius`) computed with `calc()/max()`: generic, but needs the gap in a variable for every container; more code than the 4 fixes it enables.
3. Only a CLAUDE.md rule: leaves the current mismatches.

## Audit (gap = border + inset)
| Container | Outer | Gap | Rule | Inner now | Change |
|---|---|---|---|---|---|
| `.menu` (sort, view, select, status menus) | 10 | 1 + 6 = 7 | max(3, 5) = 5 | 8 / 7 | → 5 |
| `.card` hover buttons `.ha` | 12 | 8 | max(4, 6) = 6 | 7 | → 6 |
| Sign-in password eye `.w-eye` in `.w-pass > input` | 12 | 6 | max(6, 6) = 6 | 8 | → 6 |
| Settings key field `.s2-key-input` button | 10 | 1 + 4 = 5 | max(5, 5) = 5 | 8 | → 5 |
| `.segmented` | 8 | 2 | 6 | 6 | ok |
| `.search` kbd | 9 | ~8 | 4.5 | 4 | ok |
| `.modal` buttons / advanced box | 18 | 24 | blend → ~8 / ~11 | 8 / 12 | ok (within 1 px) |
| Settings `.s2-head .close` in modal | 18 | 18–24 | blend → ~8.5 | 8 | ok |
