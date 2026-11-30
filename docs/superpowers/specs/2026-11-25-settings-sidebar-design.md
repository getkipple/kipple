# Settings with sections in a sidebar (design)

**Why:** Mikhail likes the settings windows of linkit and Claude: sections in a left column, the chosen section's rows on the right (title, short grey description, control on the right). Today Kipple's settings are one long scroll.

**Goals:** the same settings, reorganised into sections; quiet, in the "Saved Board" look. **Non-goals:** new settings, new copy beyond section names, changing how Save/Cancel works. **Anti-goals:** a setting that becomes unreachable on some platform; losing the hold-to-delete, consent or key flows.

## Approaches (Mikhail picked A on 2026-11-25)
- **A. One section at a time (picked):** left column chooses a section, the right side shows only it. Phones: list of sections first, then the section with a back button.
- B. One scroll with a table of contents on the left (scroll-spy). Smaller change, but still a long page.

## Sections (only those with something to show on the platform)
| id | RU / EN | rows |
|---|---|---|
| appearance | Внешний вид / Appearance | theme, language |
| telegram (desktop) | Telegram | "Open in Telegram" cleanup, own Telegram API key (former "Advanced", still a collapsible) |
| topics | Темы без ИИ / Topics without AI | rules |
| data | Данные / Data | library, media, backup (desktop), delete all data (last) |
| privacy | Приватность / Privacy | AI tagging block when `FEATURES.ai`, link previews, anonymous stats |

Version moves to the bottom of the left column. Save/Cancel footer stays. Theme still applies at once.

## Calls left to the builder
Tabs pattern (`role=tablist`, vertical, arrow keys), width ~860px, selected item as a raised pill like the main sidebar, phone breakpoint 640px as today.
