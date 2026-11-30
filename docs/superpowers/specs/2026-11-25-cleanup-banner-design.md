# Cleanup banner on the Overview: design

Approved by Mikhail in the project thread on 2026-11-25 ("Только баннер", then "делай").

## Why
A look at Kipple through the limora-unslop skill showed a drawn banner on the Overview: the mascot sweeping junk, a short honest line and one button into Cleanup. Mikhail liked it and asked for the banner only. It gives the start screen a picture of its own and points to the one job Kipple is for: clearing the pile.

## What
- A block at the top of the Overview, before everything else: headline, one line, one button, the mascot picture on the right.
- Copy (marketing option 1, chosen by Mikhail):
  - RU: «N карточек ещё лежат кучей» / «Kipple сложит их в кучи, а ты решишь по каждой одним кликом.» / «Начать уборку»
  - EN: "N cards are still in a heap" / "Kipple groups them into piles. You decide each pile in one click." / "Start cleanup"
  - Russian agrees in number: 1 карточка лежит, 2 карточки лежат, 5 карточек лежат; English 1 card is / N cards are.
- N is the Cleanup count (cards still in piles, the number next to «Уборка» in the sidebar), so the button leads to exactly what the banner promises.
- The button opens the Cleanup screen.
- No banner when N is 0. No close button.
- Picture: crop of the blog cover `openart-kipple-cleanup.png`, background removed, bundled with the app (no network). Decorative (`alt=""`). Hidden on narrow windows and phones.
- Light and dark theme; dark gets a warm dark panel.

## Non-goals
Everything else from the mock (section spot pictures, Nunito, topic palette, warmer greys, coral active menu item).

## Approaches
1. Bundled raster picture + a small React block in Overview (chosen): the drawing is the point, and it already exists.
2. Redraw the mascot scene as SVG: much slower, no gain.
3. Reuse the small mascot from the Cleanup intro: cheap, but loses the effect Mikhail liked.
