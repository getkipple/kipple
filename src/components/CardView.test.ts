import { afterEach, describe, expect, it } from "vitest";
import { coverOf, noteFace } from "./CardView";
import { setRemoteAssets } from "../lib/assetUrl";
import type { Card, Library } from "../lib/types";

const lib = { sourceDir: "", cards: [] } as unknown as Library;
const link = (url: string, image?: string): Card => ({
  id: 1,
  date: "2026-01-01",
  kind: "link",
  text: url,
  urls: [url],
  hashtags: [],
  link: image ? { url, image, fetchedAt: "2026-01-01" } : undefined,
});

describe("coverOf with link previews off", () => {
  afterEach(() => setRemoteAssets(true));

  it("doesn't ask YouTube for a cover", () => {
    setRemoteAssets(false);
    expect(coverOf(lib, link("https://youtu.be/dQw4w9WgXcQ")).src).toBeUndefined();
  });

  it("doesn't load a page picture fetched earlier from the web", () => {
    setRemoteAssets(false);
    expect(coverOf(lib, link("https://example.com/a", "https://cdn.example.com/og.jpg")).src).toBeUndefined();
  });

  it("still shows a cover kept inside the library (TikTok, Instagram)", () => {
    setRemoteAssets(false);
    expect(coverOf(lib, link("https://www.tiktok.com/@a/video/123456789", "data:image/jpeg;base64,AAAA")).src).toBe("data:image/jpeg;base64,AAAA");
  });

  it("shows the YouTube cover when previews are on", () => {
    setRemoteAssets(true);
    expect(coverOf(lib, link("https://youtu.be/dQw4w9WgXcQ")).src).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
  });
});

describe("noteFace: a text note shown as a sticker", () => {
  const note = (text: string, extra: Partial<Card> = {}): Card => ({ id: 2, date: "2026-01-01", kind: "text", text, urls: [], hashtags: [], ...extra });

  it("shows the note's own text", () => {
    expect(noteFace(note("  Dentist on Thursday at 16:30  "))).toEqual({ text: "Dentist on Thursday at 16:30" });
  });

  it("keeps a sensitive note off the sticker", () => {
    expect(noteFace(note("pin 1234", { sensitive: true }))).toBeUndefined();
  });

  it("skips an empty note", () => {
    expect(noteFace(note("   \n "))).toBeUndefined();
  });

  it("skips links", () => {
    expect(noteFace(link("https://example.com/a"))).toBeUndefined();
  });

  it("puts a title that says something new above the text", () => {
    expect(noteFace(note("Thursday 16:30, bring the x-ray", { user: { title: "Dentist" } }))).toEqual({ title: "Dentist", text: "Thursday 16:30, bring the x-ray" });
  });

  it("shows a text post forwarded from a channel the same way", () => {
    expect(noteFace(note("Today only: 40% off", { forwardedFrom: "Some Channel" }))).toEqual({ text: "Today only: 40% off" });
  });

  it("leaves text with a link as it was", () => {
    expect(noteFace(note("read later https://example.com/a", { urls: ["https://example.com/a"] }))).toBeUndefined();
  });

  it("leaves a card marked unreadable as it was", () => {
    expect(noteFace(note("\u0000", { unreadable: true }))).toBeUndefined();
  });

  it("squeezes runs of empty lines so they don't use up the sticker", () => {
    expect(noteFace(note("a\n\n\n\n\nb"))).toEqual({ text: "a\n\nb" });
  });

  it("drops a title that only repeats the first line", () => {
    expect(noteFace(note("Packing\npassport", { ai: { title: "Packing" } as Card["ai"] }))).toEqual({ text: "Packing\npassport" });
  });
});
