// Smoke tests for the MVP flows. The same checks run against two targets (see playwright.config.ts):
//   web      the browser build with the sample library (?demo), on every PR in CI;
//   desktop  a real kipple.exe through WebView2's DevTools port (scripts/test-build.ps1).
// In the desktop app this may be the owner's real library, so every step here only reads:
// no edits, no deleting, no import, nothing sent to Telegram. Keep it that way.
import { expect, PROBE, test, ui, type Locator } from "./fixtures";

/**
 * Opens a card by its title, away from the hover buttons (junk, pin, open link) that sit at the
 * card's edges: a click in the middle of a narrow card could land on one of them.
 */
const openCard = (card: Locator) => card.locator("h3").first().click();

test("app starts with the library in the sidebar", async ({ kipple }) => {
  await expect(kipple.getByRole("button", { name: ui((d) => d.nav.all, { prefix: true }) })).toBeVisible();
});

test("All cards shows the cards", async ({ kipple, openAllCards }) => {
  await openAllCards();
  await expect(kipple.getByRole("heading", { level: 1, name: ui((d) => d.nav.all) })).toBeVisible();
  await expect(kipple.locator("article").first()).toBeVisible();
});

// Titles a card makes up on the spot ("Photo, 24 Nov", "Untitled", or a nearby message's text on an
// uncaptioned photo) are not in the search index. A real library often starts with such photos, so
// there the test looks among links, whose titles come from the link, its site or the message text.
const madeUpTitle = ui(
  (d) => [...[d.card.kindPhoto, d.card.kindVideo, d.card.kindGif, d.card.kindFile, d.card.kindAudio].map((k) => `${k}, `), d.common.untitled, d.card.unreadable],
  { prefix: true },
);

test("search finds a card by a word from its title", async ({ kipple, openAllCards, sampleLibrary }) => {
  await openAllCards();
  const links = kipple.getByRole("button", { name: ui((d) => d.nav.links) }).first();
  const onlyLinks = !sampleLibrary && (await links.count()) > 0;
  if (onlyLinks) await links.click();
  try {
    const titles = (await kipple.locator("article h3").allInnerTexts()).map((t) => t.trim());
    const title = titles.find((t) => t && !madeUpTitle.test(t));
    if (!sampleLibrary) test.skip(!title, "no link card on the first screen has a title of its own");
    if (!title) throw new Error("the sample library should start with a titled card");
    const word = title.split(/[^\p{L}\p{N}]+/u).find((w) => w.length >= 4) ?? title;
    await kipple.getByPlaceholder(ui((d) => d.toolbar.search)).fill(word);
    await expect(kipple.locator("article h3").filter({ hasText: title }).first()).toBeVisible();
  } finally {
    await kipple.getByPlaceholder(ui((d) => d.toolbar.search)).fill("");
    if (onlyLinks) await links.click(); // back to everything, so the app is left as it was
  }
});

test("a kind filter narrows the list", async ({ kipple, openAllCards, sampleLibrary }) => {
  await openAllCards();
  const filters = kipple.getByRole("button", {
    name: ui((d) => [d.nav.links, d.nav.photos, d.nav.videos, d.nav.docs, d.nav.audio, d.nav.notes]),
  });
  if (!sampleLibrary) test.skip((await filters.count()) < 2, "fewer than two kinds of cards in this library");
  expect(await filters.count()).toBeGreaterThanOrEqual(2);
  const total = await kipple.locator("article").count();
  const filter = filters.first();
  await filter.click();
  try {
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(kipple.locator("article").first()).toBeVisible();
    expect(await kipple.locator("article").count()).toBeLessThanOrEqual(total);
  } finally {
    await filter.click(); // back to everything, so the app is left as it was
  }
  await expect(filter).not.toHaveAttribute("aria-pressed", "true");
});

test("a card opens and closes", async ({ kipple, openAllCards }) => {
  await openAllCards();
  await openCard(kipple.locator("article").first());
  const panel = kipple.getByRole("complementary", { name: ui((d) => d.detail.label) });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: ui((d) => d.common.close) }).click();
  await expect(panel).toBeHidden();
});

for (const video of [
  { site: "YouTube", query: "youtube", src: /^https:\/\/www\.youtube-nocookie\.com\/embed\// },
  { site: "Instagram", query: "instagram", src: /^https:\/\/www\.instagram\.com\/p\/[^/]+\/embed\/$/ },
]) {
  test(`${video.site} video plays inside the card without shaking`, async ({ kipple, openAllCards, sampleLibrary }) => {
    await openAllCards();
    await kipple.getByPlaceholder(ui((d) => d.toolbar.search)).fill(video.query);
    // With link previews on, an Instagram reel loads straight away; otherwise there is a Play button first.
    const play = kipple.getByRole("button", { name: ui((d) => d.player.play) }).first();
    const frame = kipple.locator("iframe").filter({ visible: true }).first();
    const cards = kipple.locator("article");
    const n = Math.min(await cards.count(), 8);
    let found = false;
    for (let i = 0; i < n && !found; i++) {
      await openCard(cards.nth(i));
      found = await expect(play.or(frame))
        .toBeVisible({ timeout: 3000 })
        .then(() => true, () => false);
      if (!found) await kipple.keyboard.press("Escape");
    }
    if (!sampleLibrary) test.skip(!found, `no ${video.site} video in this library`);
    expect(found, `a ${video.site} card with a player`).toBe(true);

    if (await play.isVisible()) await play.click();
    await expect(frame).toHaveAttribute("src", video.src);
    await expect.poll(async () => (await frame.boundingBox())?.height ?? 0).toBeGreaterThan(150);

    // Shaking (PR #98): the player may resize once while the embed loads, but then it must keep its
    // place and size. A shaking player never holds still for 1.5 s; a slow embed just settles later.
    let last = JSON.stringify(await frame.boundingBox());
    let still = 0;
    await expect
      .poll(
        async () => {
          const box = JSON.stringify(await frame.boundingBox());
          still = box === last ? still + 250 : 0;
          last = box;
          return still;
        },
        { message: "the player holds still for 1.5 s", timeout: 15_000, intervals: [250] },
      )
      .toBeGreaterThanOrEqual(1500);
  });
}

test("Settings opens and closes without saving", async ({ kipple }) => {
  await kipple.getByRole("button", { name: ui((d) => d.toolbar.settings) }).first().click();
  const title = kipple.getByRole("heading", { level: 2, name: ui((d) => d.settings.title) });
  await expect(title).toBeVisible();
  // Close, never Save or "Hold to delete": in the desktop app these are real settings.
  await kipple.getByRole("banner").filter({ has: title }).getByRole("button", { name: ui((d) => d.common.close) }).click();
  await expect(title).toBeHidden();
});

test("Settings shows one section at a time", async ({ kipple }) => {
  await kipple.getByRole("button", { name: ui((d) => d.toolbar.settings) }).first().click();
  const dialog = kipple.getByRole("dialog", { name: ui((d) => d.settings.title) });
  await expect(dialog.getByRole("tab", { name: ui((d) => d.settings.secAppearance) })).toHaveAttribute("aria-selected", "true");
  await expect(dialog.getByText(ui((d) => d.theme.label), { exact: true })).toBeVisible();
  await dialog.getByRole("tab", { name: ui((d) => d.settings.secData) }).click();
  // Only looked at, never held: in the desktop app this is the real button.
  await expect(dialog.getByText(ui((d) => d.settings.wipe), { exact: true })).toBeVisible();
  await expect(dialog.getByText(ui((d) => d.theme.label), { exact: true })).toBeHidden();
  await dialog.getByRole("button", { name: ui((d) => d.common.close) }).click();
  await expect(dialog).toBeHidden();
});

test("Settings has a Support section with the donation links", async ({ kipple }) => {
  await kipple.getByRole("button", { name: ui((d) => d.toolbar.settings) }).first().click();
  const dialog = kipple.getByRole("dialog", { name: ui((d) => d.settings.title) });
  await dialog.getByRole("tab", { name: ui((d) => d.settings.secSupport) }).click();
  const panel = dialog.getByRole("tabpanel", { name: ui((d) => d.settings.secSupport) });
  // Only looked at, never clicked: they would open the browser.
  await expect(panel.getByRole("link", { name: ui((d) => d.settings.give.kofi) })).toHaveAttribute("href", "https://ko-fi.com/tamekipple");
  await expect(panel.getByRole("link", { name: ui((d) => d.settings.give.tribute) })).toHaveAttribute("href", /^https:\/\/web\.tribute\.tg\//);
  await expect(panel.getByRole("link", { name: ui((d) => d.settings.give.starAction) })).toHaveAttribute("href", "https://github.com/getkipple/kipple");
  await dialog.getByRole("button", { name: ui((d) => d.common.close) }).click();
  await expect(dialog).toBeHidden();
});

test("Settings sections follow the arrow keys", async ({ kipple }) => {
  await kipple.getByRole("button", { name: ui((d) => d.toolbar.settings) }).first().click();
  const dialog = kipple.getByRole("dialog", { name: ui((d) => d.settings.title) });
  await dialog.getByRole("tab", { name: ui((d) => d.settings.secAppearance) }).focus();
  await kipple.keyboard.press("End");
  const last = dialog.getByRole("tab").last();
  await expect(last).toBeFocused();
  await expect(last).toHaveAttribute("aria-selected", "true");
  await expect(dialog.getByRole("tabpanel")).toHaveCount(1);
  await dialog.getByRole("button", { name: ui((d) => d.common.close) }).click();
});

test("Settings on a phone: list first, then a section, then back", async ({ kipple }) => {
  test.skip(!!process.env.KIPPLE_CDP, "the desktop window has a fixed size");
  await kipple.setViewportSize({ width: 390, height: 844 });
  await kipple.getByRole("button", { name: ui((d) => d.toolbar.settings) }).first().click();
  const dialog = kipple.getByRole("dialog", { name: ui((d) => d.settings.title) });
  const data = dialog.getByRole("tab", { name: ui((d) => d.settings.secData) });
  await data.click();
  await expect(dialog.getByText(ui((d) => d.settings.wipe))).toBeVisible();
  await expect(data).toBeHidden();
  await dialog.getByRole("button", { name: ui((d) => d.settings.back) }).click();
  await expect(data).toBeFocused();
  await dialog.getByRole("button", { name: ui((d) => d.common.close) }).click();
});

// The safety net itself: in the desktop app, commands that change Telegram never reach Rust.
// The probe is a command that doesn't exist, so even without the guard nothing would happen.
test("Telegram-changing commands are blocked in the desktop app", async ({ kipple }) => {
  test.skip(!process.env.KIPPLE_CDP, "the browser build has no Tauri commands");
  const error = await kipple.evaluate(async (probe) => {
    const w = window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string) => Promise<unknown> } };
    return w.__TAURI_INTERNALS__.invoke(probe).then(
      () => "ran",
      (e) => String(e),
    );
  }, PROBE);
  expect(error).toBe(`smoke tests: ${PROBE} is blocked`);
});

test("only cards that can be selected offer Select: none on the overview, every one in All cards", async ({ kipple, openAllCards }) => {
  const select = (scope: Locator) => scope.getByRole("button", { name: ui((d) => d.card.select) });
  await kipple.getByRole("button", { name: ui((d) => d.nav.home, { prefix: true }) }).first().click();
  const overviewCard = kipple.locator("article").first();
  await expect(overviewCard).toBeVisible();
  await overviewCard.hover();
  await expect(select(overviewCard)).toHaveCount(0);
  await openAllCards();
  const card = kipple.locator("article").first();
  await card.hover();
  await expect(select(card)).toHaveCount(1);
});

// The round Close over a full-window photo: the cross sits in the middle of its circle. The
// global button padding once squeezed the icon's box, and the cross slid 6 px to the right.
test("the full-window photo's Close has its cross in the middle", async ({ kipple, openAllCards, sampleLibrary }) => {
  await openAllCards();
  const photos = kipple.getByRole("button", { name: ui((d) => d.nav.photos) });
  if (!sampleLibrary) test.skip((await photos.count()) === 0, "no photos in this library");
  await photos.first().click();
  try {
    await openCard(kipple.locator("article").first());
    const photo = kipple.locator("img.zoomable").filter({ visible: true }).first();
    // In a real library the first photo may still be only in Telegram, with nothing to open.
    if (!sampleLibrary) test.skip(!(await photo.isVisible({ timeout: 3000 }).catch(() => false)), "the first photo card has no downloaded photo");
    await photo.click();
    const close = kipple.getByRole("dialog", { name: ui((d) => d.gallery.label) }).getByRole("button", { name: ui((d) => d.common.close) });
    await expect(close).toBeVisible();
    const button = (await close.boundingBox())!;
    const icon = (await close.locator("svg").boundingBox())!;
    expect(Math.abs(icon.x + icon.width / 2 - (button.x + button.width / 2))).toBeLessThanOrEqual(1);
    expect(Math.abs(icon.y + icon.height / 2 - (button.y + button.height / 2))).toBeLessThanOrEqual(1);
    await close.click();
    await expect(close).toBeHidden();
  } finally {
    try {
      // Escape closes the photo, then the card.
      for (const overlay of [kipple.locator(".lightbox"), kipple.getByRole("complementary", { name: ui((d) => d.detail.label) })]) {
        if (await overlay.isVisible()) await kipple.keyboard.press("Escape");
        await expect(overlay).toBeHidden();
      }
    } finally {
      await photos.first().click(); // back to everything, so the app is left as it was
    }
  }
});

test("the overview's cleanup banner opens Cleanup", async ({ kipple, sampleLibrary }) => {
  const overview = kipple.getByRole("button", { name: ui((d) => d.nav.home, { prefix: true }) }).first();
  await overview.click();
  const go = kipple.getByRole("button", { name: ui((d) => d.overview.heroAction) });
  if (!sampleLibrary) test.skip(!(await go.isVisible()), "nothing left to clean up in this library");
  await expect(go).toBeVisible();
  await go.click();
  await expect(kipple.getByRole("heading", { level: 1, name: ui((d) => d.cleanup.title) })).toBeVisible();
  // Back to the start screen, so the next test doesn't begin on Cleanup.
  await overview.click();
});
