// Renders the reel to MP4, frame by frame, from a running app.
//   npm run build && npm start   (in one terminal)
//   npm run render               (in another)  ->  out/reel-12-closed-lost-money.mp4
// Needs ffmpeg on PATH and Playwright's Chromium (npx playwright install chromium).
// Other reels: REEL_URL=http://localhost:3000/render/the-1047-text REEL_OUT=out/the-1047-text.mp4
// Transparent overlay (ProRes 4444 .mov): add REEL_ALPHA=1, REEL_OUT=out/<name>.mov and point
// REEL_URL at an /overlay page. Alpha comes from a black/white difference matte (no omitBackground).
// Note: page.evaluate must not return the timeline (hence `void`); serializing it hangs the page.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const URL = process.env.REEL_URL ?? "http://localhost:3000/render";
const OUT = process.env.REEL_OUT ?? "out/reel-12-closed-lost-money.mp4";
const FPS = Number(process.env.REEL_FPS ?? 30);
const ALPHA = process.env.REEL_ALPHA === "1";

mkdirSync("out", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: "load" });
await page.waitForFunction(() => window.__reel);
await page.evaluate(() => Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(r, 4000))]));
const duration = await page.evaluate(() => window.__reel.duration);
const frames = Math.round(duration * FPS);

const X264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium", "-movflags", "+faststart"];
const PRORES = ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-qscale:v", "8", "-alpha_bits", "8", "-vendor", "apl0"];
const seek = (t) => page.evaluate((t) => void window.__reel.tl.time(t, false), t);

if (!ALPHA) {
  const ff = spawn("ffmpeg", ["-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", ...X264, OUT], {
    stdio: ["pipe", "ignore", "inherit"],
  });
  for (let f = 0; f < frames; f++) {
    await seek(f / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 90 === 0) console.log(`frame ${f}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
} else {
  // Difference matte: every frame is shot twice, over black and over white, and ffmpeg works out
  // alpha = 1 - (white - black) and un-premultiplies the colour. This avoids omitBackground,
  // which hangs headless Chromium on long renders.
  // One pipe, frames interleaved black, white, black, white… (two pipes deadlock ffmpeg's demuxers).
  const ff = spawn(
    "ffmpeg",
    [
      "-y", "-hide_banner", "-loglevel", "warning",
      "-f", "image2pipe", "-framerate", String(FPS * 2), "-i", "-",
      "-filter_complex",
      `[0:v]format=gbrp,split[x][y];` +
        `[x]select='not(mod(n\\,2))',setpts=N/${FPS}/TB,split[b1][b2];` +
        `[y]select='mod(n\\,2)',setpts=N/${FPS}/TB[w];` +
        "[w][b1]blend=all_mode=difference,extractplanes=g,negate[a];" +
        "[b2][a]alphamerge,unpremultiply=inplace=1,format=yuva444p10le[out]",
      "-map", "[out]", "-r", String(FPS),
      ...PRORES,
      OUT,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const write = async (buf) => {
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  };
  const bg = (c) => page.evaluate((c) => void (document.documentElement.style.background = document.body.style.background = c), c);
  for (let f = 0; f < frames; f++) {
    await seek(f / FPS);
    await bg("#000");
    await write(await page.screenshot({ type: "png" }));
    await bg("#fff");
    await write(await page.screenshot({ type: "png" }));
    if (f % 90 === 0) console.log(`frame ${f}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
}
await browser.close();
console.log("wrote", OUT);
