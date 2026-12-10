import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LangSwitch } from "./LangSwitch";
import { ru } from "../i18n/ru";

const html = (l: "ru" | "en") => renderToStaticMarkup(<LangSwitch current={l} label={ru.settings.language} onPick={() => {}} />);

describe("LangSwitch on the start screen", () => {
  it("marks the current language, keeping it the same button so focus stays put after a switch", () => {
    expect(html("ru")).toMatch(/<button[^>]*aria-current="true"[^>]*lang="ru"[^>]*>Русский<\/button>/);
    expect(html("ru")).not.toMatch(/aria-current="true"[^>]*>English</);
  });

  it("offers the other language as a button named in its own language", () => {
    expect(html("ru")).toMatch(/<button[^>]*lang="en"[^>]*>English<\/button>/);
    expect(html("en")).toMatch(/<button[^>]*lang="ru"[^>]*>Русский<\/button>/);
  });

  it("is a labelled group", () => {
    expect(html("en")).toMatch(/role="group"[^>]*aria-label="Язык интерфейса"/);
  });
});
