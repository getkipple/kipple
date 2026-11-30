# Demo that looks like a real person's Saved Messages

**Why:** the demo is seen by guests on getkipple.io/app/ and is used for blog screenshots and clips (owner, 2026-11-23). It should read like a real person's Saved Messages: videos, articles (our own blog among them), forwards from the Kipple channel, ordinary notes.

## Approaches
1. **Build on open PR #95 (picked).** It already replaced the 11-message fixture with ~90 hand-written messages per language. Add what is missing on top.
2. Rewrite the demo from scratch: duplicates #95's work for no gain.
3. Keep main's fixture and append a few cards: the 60 repeated cards stay, so it still looks dead.

## Design
- Base: #95 merged with current main. This PR replaces #95.
- **Kipple channel** (forwarded from "Kipple", the @tamekipple channel) replaces the made-up "Design Weekly" channel, same shape, 6 posts: product tips and two posts announcing blog articles. No dev history, no build dates. Cleanup still shows exactly two channel piles (Deals to throw out, Kipple to keep).
- **Our blog:** all 5 live articles linked, `getkipple.io/blog/<slug>/` in EN, `getkipple.io/ru/blog/<slug>/` in RU, titles and descriptions as on the site. 2 come through the channel, 3 saved directly, so getkipple.io stays under the site-pile threshold (5) and youtube.com stays the only site pile.
- **More video:** one TikTok (TikTok's own oEmbed documentation sample, a real public video, so it plays).
- **More ordinary notes:** a couple more everyday notes.
- Pictures stay drawn in code: nothing loaded from the network.
- Constraints: MVP freeze (features.ts) untouched, no new version, both languages same shape.

## Left to the builder
Exact copy of channel posts and notes (short, plain, human).
