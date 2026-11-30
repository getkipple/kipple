import { afterAll, describe, expect, it } from "vitest";
import { setLang, type Lang } from "../i18n";
import { ru } from "../i18n/ru";
import { en } from "../i18n/en";
import { demoLibrary } from "./demo";
import { breakdown } from "./cleanup";
import { effectiveTitle, effectiveTopic, matchesFilter } from "./library";
import { linkCounts } from "./linkcheck";
import { cardEmbed } from "./embeds";
import { setRemoteAssets, shownAssetUrl } from "./assetUrl";
import { platform } from "@platform";
import { countDuplicateGroups, findDuplicates } from "./smart";
import type { CardKind } from "./types";

afterAll(() => setLang("ru"));

/** The demo is what people (and every recording) see of Kipple, so it has to keep showing each thing. */
describe.each<Lang>(["en", "ru"])("the demo archive (%s)", (l) => {
  setLang(l);
  const lib = demoLibrary();
  const live = lib.cards.filter((c) => matchesFilter(c, "all"));
  const b = breakdown(lib.cards);
  const pile = (kind: string) => b.piles.filter((p) => p.kind === kind);

  it("has every kind of message Kipple reads", () => {
    const kinds = new Set(lib.cards.map((c) => c.kind));
    for (const k of ["link", "photo", "video", "animation", "document", "voice", "video_note", "audio", "sticker", "text", "poll", "location", "contact"] satisfies CardKind[]) expect(kinds, k).toContain(k);
    expect(lib.cards.some((c) => c.album?.length)).toBe(true);
  });

  it("gives each card its own id, newest first", () => {
    expect(new Set(lib.cards.map((c) => c.id)).size).toBe(lib.cards.length);
    expect(lib.cards.every((c, i) => i === 0 || lib.cards[i - 1].date >= c.date)).toBe(true);
  });

  it("is half sorted already: topics from sites and topics picked by hand", () => {
    const topics = new Set(live.map(effectiveTopic).filter(Boolean));
    expect(topics.size).toBeGreaterThanOrEqual(6);
    expect(topics.size).toBeLessThanOrEqual(8);
    expect(live.some((c) => !c.user?.topic && effectiveTopic(c))).toBe(true);
    expect(b.sorted.topics).toBeGreaterThanOrEqual(25);
  });

  it("leaves a pile of every kind for the cleanup screen", () => {
    for (const k of ["junk", "dupes", "photos", "videos", "files", "audio", "old", "notes"]) expect(pile(k).length, k).toBe(1);
    expect(pile("channel").length).toBe(2);
    expect(pile("site").map((p) => p.name)).toEqual(["youtube.com"]);
    // The notes about money look like the topic the person sorted three cards into.
    expect(pile("like").length).toBe(1);
    expect(pile("like")[0].cards.length).toBe(3);
  });

  it("shows a reel by its caption, not by Instagram's page title", () => {
    const reel = lib.cards.find((c) => c.urls[0]?.includes("instagram.com/reel/"))!;
    expect(effectiveTitle(reel)).not.toContain("Instagram");
    expect(effectiveTitle(reel)).toContain("FAJITA BOMBS");
  });

  it("keeps passwords apart and finds the copies and the dead links", () => {
    expect(b.sensitive).toBe(3);
    expect(countDuplicateGroups(live, findDuplicates(live))).toBe(2);
    const links = linkCounts(lib.cards);
    expect(links.broken.length).toBe(2);
    expect(links.checked).toBe(links.links);
  });

  it("saves every article of our blog, in the reader's language", () => {
    const base = l === "ru" ? "https://getkipple.io/ru/blog/" : "https://getkipple.io/blog/";
    const saved = new Set(lib.cards.map((c) => c.urls[0]).filter((u) => u?.startsWith(base)));
    for (const slug of ["recover-telegram-saved-messages", "search-telegram-saved-messages", "organize-telegram-saved-messages", "clean-up-telegram-saved-messages", "telegram-bookmark-manager"])
      expect(saved, slug).toContain(`${base}${slug}/`);
  });

  it("has posts forwarded from the Kipple channel, worth a pile of their own", () => {
    expect(lib.cards.filter((c) => c.forwardedFrom === "Kipple").length).toBeGreaterThanOrEqual(5);
    expect(pile("channel").map((p) => p.name)).toContain("Kipple");
  });

  it("has a TikTok video that plays inside the card", () => {
    expect(lib.cards.some((c) => cardEmbed(c)?.provider === "tiktok")).toBe(true);
  });

  it("shows our blog articles with their real covers, shipped with the app", () => {
    const blog = lib.cards.filter((c) => /^https:\/\/getkipple\.io\/(ru\/)?blog\//.test(c.urls[0] ?? ""));
    expect(blog.length).toBe(5);
    setRemoteAssets(false);
    for (const c of blog) {
      expect(c.link?.image, c.urls[0]).toMatch(/\.webp$/);
      expect(shownAssetUrl(c.link?.image), c.urls[0]).toBe(c.link?.image);
    }
  });

  it("shows every video link with the video's real cover, shipped with the app", () => {
    const videos = lib.cards.filter((c) => c.kind === "link" && cardEmbed(c)?.video);
    expect(videos.length).toBeGreaterThan(10);
    setRemoteAssets(false);
    for (const c of videos) {
      expect(c.link?.image, c.urls[0]).toMatch(/\.webp$/);
      expect(shownAssetUrl(c.link?.image), c.urls[0]).toBe(c.link?.image);
    }
  });

  it("shows real covers for links to pages that have one, shipped with the app", () => {
    setRemoteAssets(false);
    let found = 0;
    for (const url of ["https://www.imdb.com/title/tt0083658/", "https://www.kinopoisk.ru/film/403/", "https://www.seriouseats.com/the-best-slow-cooked-bolognese-sauce-recipe"]) {
      const c = lib.cards.find((c) => c.urls[0] === url);
      if (!c) continue; // each language saves its own sites
      found++;
      expect(c.link?.image, url).toMatch(/\.webp$/);
      expect(shownAssetUrl(c.link?.image), url).toBe(c.link?.image);
    }
    expect(found).toBeGreaterThan(0); // each language saves some of these pages
  });

  it("has an album of real autumn landscapes", () => {
    const c = lib.cards.find((c) => c.kind === "photo" && c.album?.length === 4 && /autumn-1\.webp$/.test(c.media?.path ?? ""));
    expect(c).toBeDefined();
    for (const m of [c!.media!, ...c!.album!]) expect(platform.mediaUrl("demo", m.path!), m.path).toBe(m.path);
  });

  it("draws or ships every picture itself: nothing is loaded from the network", () => {
    setRemoteAssets(false);
    const srcs = lib.cards.flatMap((c) => [c.media?.path, c.media?.thumb, c.link?.image, ...(c.album ?? []).map((m) => m.path)]).filter(Boolean);
    expect(srcs.length).toBeGreaterThan(40);
    for (const s of srcs) expect(s!.startsWith("data:") || shownAssetUrl(s) === s, s).toBe(true);
  });
});

it("tells the same story in both languages", () => {
  const shape = (d: typeof ru.demo) => d.cards.map((s) => [s.k ?? (s.url ? "link" : "text"), s.d, s.from ? "ch" : "", s.topic ? "t" : "", !!s.pin, s.pic ?? "", s.album ?? 0].join());
  expect(shape(en.demo)).toEqual(shape(ru.demo));
});
