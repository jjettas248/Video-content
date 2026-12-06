# Video content

Short-form video reels built as React components: Next.js, Tailwind, shadcn/ui, the Kokonut UI registry and GSAP.

## Run

```bash
npm install
npm run dev      # http://localhost:3000 plays the reel, fitted to the window
```

## Render to MP4

```bash
npm run build && npm start     # terminal 1
npm run render                 # terminal 2 -> out/reel-12-closed-lost-money.mp4
```

Other reels and the transparent overlay:

```bash
REEL_URL=http://localhost:3000/render/the-1047-text REEL_OUT=out/the-1047-text.mp4 npm run render
REEL_URL=http://localhost:3000/render/the-1047-text/overlay REEL_OUT=out/the-1047-text-overlay.mov REEL_ALPHA=1 npm run render
```

The overlay is ProRes 4444 with alpha (graphics only) for laying over real footage.

Script 6 ("Everyone says stop answering after hours", 35s) renders its overlay with the difference-matte
renderer `scripts/render-matte.mjs` (shared with Script 7: each frame shot on black and on white,
`scripts/matte.py` recovers alpha), because `omitBackground` hangs headless Chromium. It writes both a
ProRes 4444 `.mov` and a VP9-alpha `.webm`:

```bash
REEL_URL=http://localhost:3000/render/after-hours REEL_OUT=out/script-6-after-hours.mp4 npm run render
REEL_URL=http://localhost:3000/render/after-hours/overlay REEL_OUT=out/script-6-after-hours-overlay node scripts/render-matte.mjs
```

Needs Python 3 with numpy + Pillow.

`scripts/render.mjs` opens `/render` (the reel at 1080x1920, paused), steps the GSAP timeline frame by frame at 30 fps and pipes the frames to ffmpeg. It needs `ffmpeg` and Playwright's Chromium.

## Layout

- `src/components/reel/script.ts`: script lines, caption timing, cut points
- `src/components/reel/Reel.tsx`: scenes and the GSAP timeline
- `src/components/reel-1047/`: Script 1, "The 10:47pm text" (20s). Claim-check values (exact product reply text, approval-on-by-default flag) live in its `script.ts`. Preview at `/the-1047-text`.
- `src/components/reel-after-hours/`: Script 6, "Everyone says stop answering after hours" (35s, talking head). `BUILD_VERB` in its `script.ts` switches "building" / "testing" in the last line; caption timing is estimated per word there until real footage timestamps exist. Preview at `/after-hours`.
- `src/lib/gsap.ts`: the only place GSAP is imported and plugins are registered
- Kokonut UI components: `npx shadcn@latest add @kokonutui/<name>`
