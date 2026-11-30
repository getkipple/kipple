# Live demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** demo archive with our blog, Kipple channel forwards, TikTok and more notes.
**Architecture:** content only: `src/i18n/demo.en.ts`, `src/i18n/demo.ru.ts` (DemoSpec lists), tests in `src/lib/demo.test.ts`.
**Spec:** docs/superpowers/specs/2026-11-23-demo-alive-design.md

## Global Constraints
- Channel name exactly `Kipple`; blog URLs `https://getkipple.io/blog/<slug>/` (en), `https://getkipple.io/ru/blog/<slug>/` (ru); slugs: recover-telegram-saved-messages, search-telegram-saved-messages, organize-telegram-saved-messages, clean-up-telegram-saved-messages, telegram-bookmark-manager.
- EN and RU lists keep the same shape (existing test). Never mention build time.

## Review Focus
- Blog links counted as a site pile (must stay < 5 direct) — pinned by existing `pile("site")` test.
- Channel pile count stays 2 — existing test.
- Picture loaded from network — existing `data:` test.

### Task 1: tests then content
- [ ] Add failing tests in demo.test.ts: (a) every blog slug linked in the reader's language; (b) ≥5 cards forwarded from `Kipple` and a channel pile named `Kipple`; (c) a card whose `cardEmbed` provider is `tiktok`.
- [ ] Run `npx vitest run src/lib/demo.test.ts` → the new tests fail.
- [ ] Replace DESIGN channel with Kipple posts, add blog links, TikTok, two notes in both lists.
- [ ] Run tests → pass; `npx tsc --noEmit`; commit.
