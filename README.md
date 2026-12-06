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

"What if it quotes the wrong price?" (screen recording, 30s):

```bash
REEL_URL=http://localhost:3000/render/wrong-price REEL_OUT=out/wrong-price.mp4 npm run render
```

The overlay is ProRes 4444 with alpha (graphics only) for laying over real footage.

`scripts/render.mjs` opens `/render` (the reel at 1080x1920, paused), steps the GSAP timeline frame by frame at 30 fps and pipes the frames to ffmpeg. It needs `ffmpeg` and Playwright's Chromium.

## Layout

- `src/components/reel/script.ts`: script lines, caption timing, cut points
- `src/components/reel/Reel.tsx`: scenes and the GSAP timeline
- `src/components/reel-1047/`: Script 1, "The 10:47pm text" (20s). Claim-check values (exact product reply text, approval-on-by-default flag) live in its `script.ts`. Preview at `/the-1047-text`.
- `src/components/reel-wrong-price/`: "What if it quotes the wrong price?" (30s, screen recording + voiceover captions). Script lines, flag wording and claim-check notes live in its `script.ts`. Preview at `/wrong-price`.
- `src/lib/gsap.ts`: the only place GSAP is imported and plugins are registered
- Kokonut UI components: `npx shadcn@latest add @kokonutui/<name>`
