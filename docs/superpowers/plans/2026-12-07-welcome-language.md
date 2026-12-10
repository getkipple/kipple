# Plan: language switch on the start screen

1. Test first: `src/components/LangSwitch.test.tsx` renders `LangSwitch` with
   `react-dom/server` and checks: current language is not a button and has aria-current;
   the other is a button with its `lang`; group label is the Language string. Run, see it fail.
2. Add `LangSwitch` (in `Welcome.tsx`, exported), CSS for the muted current item.
3. Wire `language`/`onLanguage` through `Welcome` and `App.tsx`.
4. Changelog line under 0.1.18 (en, ru).
5. Checks: vitest, tsc, build, build:web, web smoke; reviewers react-reviewer, silent-failure-hunter.
6. Screenshots light/dark (scratch web build with stubbed Telegram for the QR screen).
