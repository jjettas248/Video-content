// Renders the reel to MP4, frame by frame, from a running app.
//   npm run build && npm start   (in one terminal)
//   npm run render               (in another)  ->  out/reel-12-closed-lost-money.mp4
// Needs ffmpeg on PATH and Playwright's Chromium (npx playwright install chromium).
// Other reels: REEL_URL=http://localhost:3000/render/the-1047-text REEL_OUT=out/the-1047-text.mp4
// Transparent overlay (ProRes 4444 .mov): add REEL_ALPHA=1, REEL_OUT=out/<name>.mov and point
// REEL_URL at an /overlay page. Add REEL_WEBM=out/<name>.webm for a VP9 alpha .webm as well.
// Note: page.evaluate must not return the timeline (hence `void`); serializing it hangs the page.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
const PRORES = ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "8", "-qscale:v", "8", "-vendor", "apl0"];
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
  // Alpha via a difference matte. Headless Chromium can hang on omitBackground screenshots, so
  // each frame is shot twice, over black and over white. alpha = 1 - (white - black), and the
  // over-black frame is the colour premultiplied by alpha, so ffmpeg unpremultiplies it.
  // Writes ProRes 4444 (REEL_OUT, .mov) and, with REEL_WEBM=<path>, a VP9 alpha .webm too.
  const dir = mkdtempSync(join(tmpdir(), "reel-matte-"));
  const setBg = (c) =>
    page.evaluate((c) => {
      document.documentElement.style.background = c;
      document.body.style.background = c;
    }, c);
  const pad = (n) => String(n).padStart(5, "0");
  for (let f = 0; f < frames; f++) {
    await seek(f / FPS);
    await setBg("#000");
    await page.screenshot({ type: "png", path: join(dir, `b${pad(f)}.png`) });
    await setBg("#fff");
    await page.screenshot({ type: "png", path: join(dir, `w${pad(f)}.png`) });
    if (f % 90 === 0) console.log(`frame ${f}/${frames}`);
  }
  const matte =
    "[0:v]format=gbrp,split[b1][b2];[1:v]format=gbrp[w];" +
    "[w][b1]blend=all_mode=difference,extractplanes=g,negate[a];" +
    "[b2][a]alphamerge,unpremultiply=inplace=1";
  const encode = (args) =>
    new Promise((res, rej) => {
      const ff = spawn(
        "ffmpeg",
        ["-y", "-framerate", String(FPS), "-i", join(dir, "b%05d.png"), "-framerate", String(FPS), "-i", join(dir, "w%05d.png"), "-filter_complex", matte, ...args],
        { stdio: ["ignore", "ignore", "inherit"] },
      );
      ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
    });
  await encode([...PRORES, OUT]);
  if (process.env.REEL_WEBM) {
    await encode(["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30", "-row-mt", "1", "-auto-alt-ref", "0", process.env.REEL_WEBM]);
    console.log("wrote", process.env.REEL_WEBM);
  }
  rmSync(dir, { recursive: true, force: true });
}
await browser.close();
console.log("wrote", OUT);
