# Link check moves into Cleanup (short design)

**Why:** the owner wants the "Link check" block off the Overview and in Cleanup, where dead links are one more thing to tidy (thread "Перенести проверку ссылок в уборку", mock in project files `link-check-cleanup/`, approved 2026-11-25).

**Goal:** Cleanup gets a "links" row at the top of the piles; Overview no longer has the block.
**Non-goals:** no change to how links are checked (App.tsx `checkLinks`, `healthOf`); no new setting.
**Anti-goals:** no extra double-confirm press (Undo/Ctrl+Z covers it); nothing reaches Telegram.

**Approaches:** (A, picked) a separate row built from `linkCounts` over all live link cards, so dead links already in a topic or kept count too. (B) a real pile from `breakdown()`: would miss dead links already sorted, and a check button does not fit a pile.

**Design:**
- Before any check: row "Links that no longer open" with the privacy hint and "Check N links" (disabled while a job runs).
- After a check with dead links: the pile "Links that are gone · N" (kind `gone`, first in the list), buttons To junk / View / Check again / Later; hint "The site says the page is gone. X open, Y can't tell." To junk goes through the usual cleanup decision, so Undo and Ctrl+Z take it back.
- After a check with none: a quiet row "All checked links open" with the counts and "Check again".
- No "Keep" on this pile (call made in build: `kept` is also set by bulk site/channel decisions, so filtering by it would hide real dead links). "Later" sets it aside for the session.
- Shown only where checking is possible (`onCheckLinks` defined) and there are links.
