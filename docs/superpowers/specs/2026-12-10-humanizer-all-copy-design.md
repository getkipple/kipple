# Humanizer pass over all site and app copy

**Why.** The owner asked to check every Kipple text (site and app) with the humanizer skill, so the copy reads like a person wrote it.

**Goal.** One audit-and-fix pass with `.claude/skills/humanizer` (kipple-site, blader/humanizer v4.0.0): kipple-site landing, /docs, /privacy, /support, llms.txt and all blog posts (EN + RU); kipple `src/i18n/en.ts`, `src/i18n/ru.ts` and the "What's new" lines in `scripts/changelog.mjs`. One PR per repo, with a before/after list of notable changes.

**Non-goals.** AI prompts in `src/lib/prompts.ts` (the proxy checks them byte for byte). Demo library content (`src/i18n/demo.*.ts`: invented user messages, not our voice). Code, layout, tests. New features or claims.

**Anti-goals.** Changed facts, numbers, dates, UI names (menu items, buttons, Settings paths) or keys; RU and EN drifting apart in meaning; longer copy; claims that Kipple was built in one day.

**Approaches.**
1. Edit files in place with the humanizer process, file by file, in parallel per area (chosen): smallest diff, keeps structure and tests.
2. Rewrite pages from scratch: more voice change, but loses approved wording and risks facts (the owner rejected a landing rewrite before).
3. Report only, no edits: no change reaches users.

**Rules.** Humanizer patterns strongest first; act on weak tells only when several stack. No em or en dashes as connectors in the final text (in Russian prefer a colon or comma where the dash only links clauses). Keep interpolation placeholders, HTML/markdown, link targets, bold UI names, keys. Strings referenced by tests stay test-green. Changelog: app changes go under the current entries, no new version.
