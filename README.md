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

The overlay is ProRes 4444 with alpha (graphics only) for laying over real footage. Alpha comes from a difference matte (each frame shot over black and over white), because `omitBackground` hangs headless Chromium. For a VP9 alpha .webm:

```bash
ffmpeg -i out/<name>-overlay.mov -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 -auto-alt-ref 0 out/<name>-overlay.webm
```

Script 3, "Answered while my hands were in foils" (30s):

```bash
REEL_URL=http://localhost:3000/render/answered-in-foils REEL_OUT=out/answered-in-foils.mp4 npm run render
REEL_URL=http://localhost:3000/render/answered-in-foils/overlay REEL_OUT=out/answered-in-foils-overlay.mov REEL_ALPHA=1 npm run render
```

`scripts/render.mjs` opens `/render` (the reel at 1080x1920, paused), steps the GSAP timeline frame by frame at 30 fps and pipes the frames to ffmpeg. It needs `ffmpeg` and Playwright's Chromium.

## Layout

- `src/components/reel/script.ts`: script lines, caption timing, cut points
- `src/components/reel/Reel.tsx`: scenes and the GSAP timeline
- `src/components/reel-1047/`: Script 1, "The 10:47pm text" (20s). Claim-check values (exact product reply text, approval-on-by-default flag) live in its `script.ts`. Preview at `/the-1047-text`.
- `src/components/reel-foils/`: Script 3, "Answered while my hands were in foils" (30s). Claim-check values live in its `script.ts`: `MEASURED_REPLY_TIME` (null shows a marked placeholder; set it to the measured time, e.g. "0:41") and `BOOKING` (the link/deposit flow). Preview at `/answered-in-foils`.
- `src/lib/gsap.ts`: the only place GSAP is imported and plugins are registered
- Kokonut UI components: `npx shadcn@latest add @kokonutui/<name>`
