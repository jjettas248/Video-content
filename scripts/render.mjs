// Renders the reel to MP4, frame by frame, from a running app.
//   npm run build && npm start   (in one terminal)
//   npm run render               (in another)  ->  out/reel-12-closed-lost-money.mp4
// Needs ffmpeg on PATH and Playwright's Chromium (npx playwright install chromium).
// Other reels: REEL_URL=http://localhost:3000/render/the-1047-text REEL_OUT=out/the-1047-text.mp4
// Transparent overlay (ProRes 4444 .mov): add REEL_ALPHA=1, REEL_OUT=out/<name>.mov and point
// REEL_URL at an /overlay page.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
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
const PRORES = ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-vendor", "apl0"];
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
  // Headless Chromium stalls when asked for transparent screenshots of this content
  // (omitBackground), so the alpha is pulled with a difference matte instead: shoot every
  // frame over black and over white; alpha = 1 - (white - black), colour = black / alpha.
  const dir = "out/.matte";
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(`${dir}/b`, { recursive: true });
  mkdirSync(`${dir}/w`, { recursive: true });
  await page.addStyleTag({ content: "html,body{background:var(--matte)!important}" });
  const shoot = async (color, path) => {
    await page.evaluate((c) => document.documentElement.style.setProperty("--matte", c), color);
    await page.screenshot({ type: "png", path });
  };
  for (let f = 0; f < frames; f++) {
    await seek(f / FPS);
    const n = String(f).padStart(5, "0");
    await shoot("#000", `${dir}/b/${n}.png`);
    await shoot("#fff", `${dir}/w/${n}.png`);
    if (f % 90 === 0) console.log(`frame ${f}/${frames}`);
  }
  const graph = [
    "[0]format=gbrp,split[b1][b2]",
    "[1]format=gbrp[w]",
    "[w][b1]blend=all_expr='clip(255-(A-B),0,255)',extractplanes=g,split[a1][a2]",
    "[a1]format=gbrp[ag]",
    "[b2][ag]blend=all_expr='if(gt(B,0),min(255,A*255/B),0)'[c]",
    "[c][a2]alphamerge[v]",
  ].join(";");
  const ff = spawn(
    "ffmpeg",
    ["-y", "-framerate", String(FPS), "-i", `${dir}/b/%05d.png`, "-framerate", String(FPS), "-i", `${dir}/w/%05d.png`,
      "-filter_complex", graph, "-map", "[v]", ...PRORES, OUT],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  await new Promise((r) => ff.on("close", r));
  rmSync(dir, { recursive: true, force: true });
}
await browser.close();
console.log("wrote", OUT);
