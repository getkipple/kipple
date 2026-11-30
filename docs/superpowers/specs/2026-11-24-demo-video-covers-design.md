# Demo: real covers for video links

**Why.** The owner saw TikTok and Instagram cards in the demo with drawn placeholder pictures and asked why
there's no preview from the video. The demo (web `/app/`, "Try on a sample") is what visitors and every
recording see, so it should look like a real person's Saved Messages.

**Cause.** By design: `cardOf` in `src/lib/demo.ts` gives every video link a drawn scene (`pic`, or
"hills"), because the demo loads nothing from the network. Only our blog's links ship real covers.

**Goal.** Every video link in the demo (YouTube, Instagram, TikTok, Vimeo; 15 distinct videos, both
languages) shows its real cover. **Non-goals:** Telegram's own video/photo messages keep drawn pictures;
no change to the app outside the demo. **Anti-goals:** the demo must not request anything from the
network; the bundle must not grow by megabytes.

**Approaches.**
1. *Ship the covers* (picked by the owner, 2026-11-24): download each cover once, cut to 480 px wide
   WebP, keep in `src/assets/demo-video/`, inline as data: URLs like the blog covers. No network.
   Trade-off: ~300 KB more JS; third-party thumbnails in the public source (the demo already names and
   plays these videos).
2. *Load covers at runtime* from i.ytimg.com / CDNs: breaks "demo loads nothing", CSP and privacy
   rules; Instagram/TikTok CDN URLs expire. Rejected.

**Design.** Files named `<provider>-<id>.webp` (ids from `youtubeId`, `instagramCode`, `tiktokId`,
`vimeoId` in `embeds.ts`). `demo.ts` looks the link up there after the blog cover and before the drawn
scene. A test checks each video link in the demo has a shipped `data:image/webp` cover.

## Follow-up (same day): page covers and an autumn album

Mikhail asked for real covers on the other links too (Serious Eats, IMDb) and for real autumn landscapes in the
uncaptioned 5-photo album. ~20 page covers plus 5 photos would add about 1 MB of base64 to the main chunk, so all demo
pictures (blog, video, page covers, photos) move from inlined data: URLs to separate files under `assets/`. The exact
URLs the build gives them are registered in `assetUrl.ts` (`addBundledAssets`), and `shownAssetUrl` and both platforms'
`mediaUrl` let only those through while link previews are off. Nothing is fetched from another site. Pages whose real
picture contradicts the demo's made-up title (some Russian ids), or that gave none, keep the drawn preview.
