// Transparent overlay render via a difference matte (no omitBackground, which hangs headless
// Chromium on some pages). Each frame is shot twice, on black and on white; scripts/matte.py
// recovers colour + alpha (a = 1 - (white - black), colour = black / a) and ffmpeg writes
// ProRes 4444 (.mov) and VP9 with alpha (.webm).
//   npm run build && npm start
//   REEL_URL=http://localhost:3000/render/three-ways/overlay REEL_OUT=out/three-ways-overlay node scripts/render-matte.mjs
// Needs ffmpeg, python3 with numpy + Pillow, and Playwright's Chromium.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");

const URL = process.env.REEL_URL ?? "http://localhost:3000/render/three-ways/overlay";
const OUT = process.env.REEL_OUT ?? "out/three-ways-overlay"; // no extension: writes .mov and .webm
const FPS = Number(process.env.REEL_FPS ?? 30);
const TMP = join("out", `.matte-${Date.now()}`);

mkdirSync(join(TMP, "b"), { recursive: true });
mkdirSync(join(TMP, "w"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: "load" });
await page.waitForFunction(() => window.__reel);
await page.evaluate(() => Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(r, 4000))]));
const duration = await page.evaluate(() => window.__reel.duration);
const frames = Math.round(duration * FPS);

const bg = (c) =>
  page.evaluate((c) => {
    document.documentElement.style.background = c;
    document.body.style.background = c;
  }, c);
for (let f = 0; f < frames; f++) {
  await page.evaluate((t) => void window.__reel.tl.time(t, false), f / FPS);
  const name = `${String(f).padStart(5, "0")}.png`;
  await bg("#000");
  writeFileSync(join(TMP, "b", name), await page.screenshot({ type: "png" }));
  await bg("#fff");
  writeFileSync(join(TMP, "w", name), await page.screenshot({ type: "png" }));
  if (f % 90 === 0) console.log(`frame ${f}/${frames}`);
}
await browser.close();

const mov = `${OUT}.mov`;
const ff = spawn(
  "ffmpeg",
  ["-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "1080x1920", "-framerate", String(FPS), "-i", "-",
   "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-vendor", "apl0", mov],
  { stdio: ["pipe", "ignore", "inherit"] },
);
const py = spawn("python3", ["-I", "scripts/matte.py", TMP, String(frames)], { stdio: ["ignore", "pipe", "inherit"] });
py.stdout.pipe(ff.stdin);
await new Promise((r) => ff.on("close", r));
console.log("wrote", mov);
spawnSync("ffmpeg", ["-y", "-i", mov, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30", "-row-mt", "1", "-auto-alt-ref", "0", `${OUT}.webm`], { stdio: "inherit" });
console.log("wrote", `${OUT}.webm`);
rmSync(TMP, { recursive: true, force: true });
