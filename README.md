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
REEL_URL=http://localhost:3000/render/the-1204-screenshots REEL_OUT=out/the-1204-screenshots.mp4 npm run render
REEL_URL=http://localhost:3000/render/the-1204-screenshots/overlay REEL_OUT=out/the-1204-screenshots-overlay.mov REEL_WEBM=out/the-1204-screenshots-overlay.webm REEL_ALPHA=1 npm run render
```

The overlay is ProRes 4444 with alpha (graphics only) for laying over real footage; `REEL_WEBM` adds a VP9 alpha .webm. Alpha comes from a black/white difference matte (each frame is shot twice), because headless Chromium can hang on `omitBackground` screenshots.

`scripts/render.mjs` opens `/render` (the reel at 1080x1920, paused), steps the GSAP timeline frame by frame at 30 fps and pipes the frames to ffmpeg. It needs `ffmpeg` and Playwright's Chromium.

## Layout

- `src/components/reel/script.ts`: script lines, caption timing, cut points
- `src/components/reel/Reel.tsx`: scenes and the GSAP timeline
- `src/components/reel-1047/`: Script 1, "The 10:47pm text" (20s). Claim-check values (exact product reply text, approval-on-by-default flag) live in its `script.ts`. Preview at `/the-1047-text`.
- `src/components/reel-1204/`: Script 2, "12:04am. 14 screenshots." (25s, variant B). The follow-up question claim (`ASKS_FOLLOW_UP`, confirmed by Jay) and the question/answer text live in its `script.ts`. Preview at `/the-1204-screenshots`.
- `src/lib/gsap.ts`: the only place GSAP is imported and plugins are registered
- Kokonut UI components: `npx shadcn@latest add @kokonutui/<name>`
