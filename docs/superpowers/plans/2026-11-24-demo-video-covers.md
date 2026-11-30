# Plan: demo video covers

1. Test first: in `src/lib/demo.test.ts`, every card whose `cardEmbed(c)?.video` is set has a
   `data:image/webp;base64,` `link.image`. Run, see it fail.
2. Assets: convert the 15 downloaded covers (YouTube maxres/hq, Instagram embed image, TikTok cover,
   Vimeo oEmbed thumbnail) to 480 px wide WebP q≈62 into `src/assets/demo-video/<provider>-<id>.webp`;
   crop YouTube 4:3 letterbox bars.
3. Code: in `demo.ts`, glob the folder like `BLOG_COVERS`, add `videoCover(url)`, use it in `cardOf`.
4. Run test, full `npm test`, `tsc`, both builds, web smoke; screenshot the demo light/dark.
5. Reviews: react-reviewer, security-reviewer (bundled third-party images, CSP unchanged).
6. Changelog line under 0.1.18; PR.
