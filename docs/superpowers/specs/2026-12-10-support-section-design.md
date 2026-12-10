# Settings: a "Support" section

Mikhail, 2026-12-10: replace the small "Support Kipple" link under the version in Settings with its own
Settings section, laid out like his reference (thank-you header, main donate block, small cards, a
bug/idea line). Answered on a card: include a "Star on GitHub" card.

## Goals
- A last sidebar section "Поддержать" / "Support" (heart icon) on every platform.
- Header: thanks + "made by one person in spare time". No "stays free" promise (Mikhail, 2026-12-01).
- Donate block with logo buttons Tribute and Ko-fi (RU: Tribute first; EN: Ko-fi first), same marks
  and words as getkipple.io/support, plus "All ways on the site" → the site page (covers services
  added later, like GitHub Sponsors and T-Bank, without an app update).
- (Mikhail 2026-12-10: no "All ways on the site" link; new services get added in the app.)
- (Mikhail 2026-12-10: less text — cards and the money block have no descriptions.)
- Cards: Telegram news (t.me/tamekipple), tell friends (copies https://getkipple.io), star on GitHub
  (github.com/getkipple/kipple, the public repo).
- Line: bug or idea → hello@getkipple.io (mailto).
- Version stays at the bottom of the sidebar; the old footer link goes away.

## Non-goals / anti-goals
- No third-party scripts, widgets or images loaded from donation services; outbound links only,
  opened in the system browser via `platform.openUrl` (opener:default allows https and mailto).
- No loud gradient: Saved Board accent tint, quiet like the rest of Settings.
- Not in 0.1.18; changelog under "next".

## Approaches
1. **Section in the app with buttons per service** (picked): matches the reference, buttons visible
   right away; services that appear later reach users through the site link.
2. Section with one "Support" button to the site page: app never changes when services change, but
   Mikhail asked for the logo CTAs.
3. Keep only the footer link: what he asked to replace.

## Builder notes (my calls)
- Links and order in `src/lib/support.ts` (`donateServices(lang)`), unit-tested.
- Brand marks inline SVG from Simple Icons (CC0), same as the site: Ko-fi #FF6433, Telegram plane #26A5E4
  for Tribute (no Tribute icon exists).
- Copy feedback: the "Copy link" button turns into "Copied" for 2 s; a failure says so.
- Phone layout: cards stack in one column.
