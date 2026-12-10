# Humanizer pass over all copy: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Remove AI-writing tells from all site and app copy without changing meaning.
**Architecture:** Four independent editors, one per file group, no shared files; each writes its before/after notes; the lead commits, reviews and opens one PR per repo.
**Tech stack:** Plain JS/TS string modules; `npm test` (node --test in kipple-site, vitest in kipple), `npx tsc --noEmit` in kipple.
**Spec:** `docs/superpowers/specs/2026-12-10-humanizer-all-copy-design.md`

## Global constraints
- Process: `.claude/skills/humanizer/SKILL.md` (kipple-site), file mode.
- Meaning, facts, numbers, dates, UI names, keys, placeholders (`{n}`, `${...}`), link targets and markup unchanged.
- No em/en dashes as connectors in the final text. No new claims. Never say Kipple was built in one day.
- Not touched: `src/lib/prompts.ts`, `src/i18n/demo.*.ts`.

## Review focus
- A string used inside a sentence elsewhere (labels composed at runtime) must still fit grammatically: check call sites when a string's shape changes.
- RU and EN versions of the same key must still say the same thing.
- Length limits enforced by tests (blog meta descriptions, titles) still pass.
- Blog link checks (`test/blog.test.mjs`) still pass: links not removed.
- Strings that look like tells but are UI names or quotes stay.

### Task 1: Site pages (kipple-site `copy.mjs`, `support.mjs`, `llms.mjs`)
- [ ] Mark tells, edit, `npm test` passes, notes in `/mnt/project-files/humanizer/site-pages.md`.
### Task 2: Blog posts (kipple-site `blog/*.mjs`, both languages)
- [ ] Same, notes in `/mnt/project-files/humanizer/blog.md`.
### Task 3: App EN + changelog (kipple `src/i18n/en.ts`, `scripts/changelog.mjs` en+ru)
- [ ] Same, `npm test` + `npx tsc --noEmit`, notes in `/mnt/project-files/humanizer/app-en.md`.
### Task 4: App RU (kipple `src/i18n/ru.ts`)
- [ ] Same, notes in `/mnt/project-files/humanizer/app-ru.md`.
### Task 5: Review and ship
- [ ] Spec + quality review of each diff, i18n-sync for the app, verification-loop, one PR per repo.
