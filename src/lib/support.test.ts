import { describe, expect, it } from "vitest";
import { donateServices, SUPPORT_LINKS } from "./support";

describe("donateServices", () => {
  it("puts Tribute first for Russian (it takes Russian cards)", () => {
    expect(donateServices("ru").map((s) => s.id)).toEqual(["tribute", "kofi"]);
  });
  it("puts Ko-fi first for English", () => {
    expect(donateServices("en").map((s) => s.id)).toEqual(["kofi", "tribute"]);
  });
  it("only links to https pages", () => {
    for (const l of ["en", "ru"] as const) for (const s of donateServices(l)) expect(s.url).toMatch(/^https:\/\//);
  });
});

describe("support links", () => {
  it("point at the public channel, the public repository and the site", () => {
    expect(SUPPORT_LINKS.telegram).toBe("https://t.me/tamekipple");
    expect(SUPPORT_LINKS.github).toBe("https://github.com/getkipple/kipple");
    expect(SUPPORT_LINKS.site).toBe("https://getkipple.io");
    expect(SUPPORT_LINKS.mail).toBe("mailto:hello@getkipple.io");
  });
});
