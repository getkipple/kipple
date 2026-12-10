// Concentric corners: an element sitting in the corner of a rounded container
// gets inner = outer − gap (gap = border + inset), never below half the outer
// radius; with a bigger gap it drifts back to its own radius, fully at 2 × outer.
// See the "UI taste" rule in CLAUDE.md.
import { readFileSync } from "node:fs";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

function concentric(outer: number, gap: number, own: number): number {
  const floor = outer / 2;
  const tight = Math.max(outer - gap, floor);
  if (gap <= outer - floor) return tight;
  const t = Math.min(1, (gap - (outer - floor)) / (2 * outer - (outer - floor)));
  return floor + (own - floor) * t;
}

const css = (path: string) => postcss.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

/**
 * The radius a selector sets: the last `border-radius` of any rule whose selector list has `selector`,
 * including rules inside @media blocks (an override there counts too). Throws when none sets it.
 */
function radius(file: string, selector: string): number {
  let found: string | undefined;
  css(file).walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    rule.walkDecls("border-radius", (d) => {
      found = d.value;
    });
  });
  if (found === undefined) throw new Error(`no border-radius for ${selector} in ${file}`);
  const px = /^([\d.]+)px$/.exec(found.trim());
  if (!px) throw new Error(`${selector}: expected one px value, got "${found}"`);
  return Number(px[1]);
}

/** A custom property from `:root` in px, e.g. `--radius`. */
function rootVar(file: string, name: string): number {
  let v: string | undefined;
  css(file).walkRules(":root", (rule) => rule.walkDecls(name, (d) => void (v ??= d.value)));
  return Number(/([\d.]+)px/.exec(v ?? "")?.[1]);
}

describe("nested corner radii", () => {
  it("menu items sit concentric in the menu (10px, border 1 + padding 6)", () => {
    const outer = radius("./App.css", ".menu");
    const want = Math.round(concentric(outer, 1 + 6, 8));
    expect(radius("./App.css", ".menu button")).toBe(want);
    expect(radius("./App.css", ".menu input")).toBe(want); // the search field at the top of the move-to-topic menu
    // Menus built on .menu must not bring back their own corner.
    for (const sel of [".select-menu button", ".sort-menu button", ".status-menu button", ".topic-menu button"]) {
      expect(() => radius("./App.css", sel), sel).toThrow();
    }
  });

  it("card hover buttons follow the card corner (inset 8px)", () => {
    const card = rootVar("./App.css", "--radius");
    expect(card).toBeGreaterThan(0);
    expect(radius("./App.css", ".ha")).toBe(Math.round(concentric(card, 8, 7)));
    expect(radius("./App.css", ".card.view-list:not(.cover-right) .ha")).toBe(
      Math.round(concentric(radius("./App.css", ".card.view-list"), 8, 7)),
    );
  });

  it("the show-password button follows the password field (inset 6px)", () => {
    const outer = radius("./components/Welcome.css", ".pass.w-pass > input");
    expect(radius("./components/Welcome.css", ".w-pass > .pass-eye")).toBe(Math.round(concentric(outer, 6, 8)));
  });

  it("the button in the Settings key field follows the field (border 1 + padding 4)", () => {
    const outer = radius("./components/Settings.css", ".s2-key-input");
    expect(radius("./components/Settings.css", ".s2-key-input button")).toBe(Math.round(concentric(outer, 1 + 4, 8)));
  });

  it("the segmented control already fits (8px, padding 2)", () => {
    expect(radius("./App.css", ".segmented button")).toBe(Math.round(concentric(radius("./App.css", ".segmented"), 2, 6)));
  });
});
