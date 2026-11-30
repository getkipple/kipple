# Text notes as stickers: design

## Intent
A note to self ("Dentist on Thursday at 16:30, bring the old x-ray") shows today as a big pastel tile with a lines icon and the text small below: mostly empty space. Mikhail picked option A of three mockups (2026-11-24): the note itself is the picture.

## Approaches considered
- **A. Sticker (chosen):** the whole card takes the tile colour (topic colour, else the kind's), the note's text set large on it, date and pills at the bottom on the same colour.
- B. Plain text: no tile, larger text on a white card. Quietest, but gets lost among pictures.
- C. Dark gradient cover with white text, like the demo's drawn link covers. Louder than the rest of the board; same idea as A in dark theme.

## Design
- Applies to plain text cards (`kind === "text"`, no link): your own notes and text posts forwarded from channels alike (otherwise those keep the empty tile), in the Cards (grid) and Masonry views, when the cover field isn't hidden. List and Headlines stay as they are.
- Not for sensitive cards (passwords, card numbers) or unreadable ones: they keep today's tile, so a secret isn't set large on the board.
- Text: the message text, line breaks kept, clamped (grid 6 lines, 5 under a title; masonry 10), runs of empty lines squeezed to one; the grid face is at least cover-sized and grows rather than cuts text. Hover buttons sit at the bottom of a sticker, over the date. An edited or AI title, when it differs from the first line, goes above the text in bold; otherwise there's no separate heading, so the text isn't repeated (the text itself is the card's h3). A hidden title field hides that title too.
- Colours from the existing tile tokens (`--tile-s`, `--tile-l`, hue from `hueOf(topic || kind)`); ink darker than the tile ink for reading; meta row tinted, readable in dark theme. Selected cards keep the selection colour.
- No new UI strings. No motion changes.

## Non-goals
Other kinds (contact, location, documents), the opened card, list/headline views.
