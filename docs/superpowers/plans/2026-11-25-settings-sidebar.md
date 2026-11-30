# Settings sidebar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Settings dialog with a left column of sections; the right side shows one section.
**Architecture:** a pure `settingsSections()` decides which sections exist on this platform; `SettingsDialog` keeps its state and handlers and only regroups its existing rows per section; CSS in `Settings.css`.
**Tech Stack:** React + TS, vitest, Playwright smoke (web).
**Spec:** docs/superpowers/specs/2026-11-25-settings-sidebar-design.md

## Global Constraints
- No new settings; all strings in `ru.ts` and `en.ts` (Dict type).
- No loud focus outlines; `prefers-reduced-motion` keeps it static.
- Smoke tests stay read-only (never Save, never hold-to-delete).

## Review Focus
- Web build (no Telegram): no Telegram section, no backup row; nothing points to a hidden section.
- Unsaved edits survive switching sections (state lives in the dialog, not per section).
- Keyboard: arrow keys move between sections, Tab reaches the panel.
- Phone width: list first, back returns to the list, footer buttons still reachable.
- AI consent dialog still opens over the dialog when FEATURES.ai is on.

### Task 1: `settingsSections`
**Files:** Create `src/components/settingsSections.ts`, Test `src/components/settingsSections.test.ts`
**Produces:** `type SettingsSection = "appearance" | "telegram" | "topics" | "data" | "privacy"`; `settingsSections(o: { telegram: boolean; ai: boolean; links: boolean; stats: boolean }): SettingsSection[]`
- [ ] Test: all on → `["appearance","telegram","topics","data","privacy"]`; telegram off → no "telegram"; ai, links, stats all off → no "privacy".
- [ ] Run, see fail; implement; run, pass; commit.

### Task 2: Dialog layout + strings
**Files:** Modify `src/components/Settings.tsx`, `src/components/Settings.css`, `src/i18n/ru.ts`, `src/i18n/en.ts`, `e2e/smoke.e2e.ts`
- [ ] Smoke test: open Settings, click tab "Данные/Data", expect "Удалить все данные/Delete all data" visible and "Тема/Theme" hidden; close.
- [ ] Strings: `secTopics`, `secPrivacy`, `back`, `sections` (nav label).
- [ ] Layout per spec; phone list/drill-in via a class on the modal.
- [ ] `npx tsc --noEmit`, `npm test`, `npx playwright test --project=web`; commit.
