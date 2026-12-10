import { describe, expect, it } from "vitest";
import { settingsSections } from "./settingsSections";

describe("settingsSections", () => {
  it("lists every section in order when everything is available", () => {
    expect(settingsSections({ telegram: true, ai: true, links: true, stats: true })).toEqual(["appearance", "telegram", "topics", "data", "privacy", "support"]);
  });
  it("has no Telegram section without Telegram (browser build)", () => {
    expect(settingsSections({ telegram: false, ai: false, links: true, stats: true })).toEqual(["appearance", "topics", "data", "privacy", "support"]);
  });
  it("has no Privacy section when it would be empty", () => {
    expect(settingsSections({ telegram: true, ai: false, links: false, stats: false })).toEqual(["appearance", "telegram", "topics", "data", "support"]);
  });
  it("keeps Privacy for AI alone", () => {
    expect(settingsSections({ telegram: false, ai: true, links: false, stats: false })).toContain("privacy");
  });
});
