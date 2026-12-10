# Language switch on the start screen (short design)

**Why.** The start screen (Telegram QR sign-in, or the export steps) has no way to change the
interface language: it follows the system until the person reaches Settings, which is behind
sign-in. Someone whose Windows is in English but who reads Russian (or the other way round)
meets the first screen in the wrong language. Mikhail: "здесь не хватает смены языка".

**Goal.** One quiet control on the start screen that switches RU/EN at once and is remembered.
**Non-goals.** No new languages, no "system default" option here (that stays in Settings).
**Anti-goals.** Nothing loud next to the QR; no wordy label; no loud focus outline.

## Approaches
1. **Footer line "English · Русский"** (picked, recommended): a third quiet line under the
   storage and stats lines; the current language is muted text, the other is a link. Each name is
   written in its own language, so it is found by someone who can't read the current one.
2. Small RU | EN segmented control top-right in the header: more visible, but sits under the
   window buttons (custom title bar) and adds weight to an otherwise empty header.
3. A fourth link "English" in the row under the QR: most visible, but mixes a setting with
   sign-in choices and makes the row longer.

## Design
- `Welcome` gets `language` (current `Lang`) and `onLanguage(l)`; renders `LangSwitch` in `.w-foot`.
- `LangSwitch`: a group labelled with the existing "Language" string; for each of `LANGS`, the
  all are `<button class="link-btn" lang=..>`; the current one has `aria-current` and is muted and inert, so focus stays put after a switch (react-reviewer).
- App passes `onLanguage={(l) => applySettings({...settingsRef.current, language: l})}`: saves
  to settings.json and calls `setLang`, same path as Settings; the screen re-renders via state.
- No new strings (names come from `LANGS`, label from `T.settings.language`).
- Changelog: one line under 0.1.18 in `en` and `ru`.
- If settings.json failed to load, the switch only changes this session (no save over the file) (silent-failure-hunter).
