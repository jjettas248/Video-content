// Transparent overlay render by difference matte (no omitBackground: it hangs headless Chromium).
// Each frame is shot twice, on black and on white; scripts/matte.py recovers colour + alpha
// (alpha = 1 - (white - black)) and pipes RGBA to ffmpeg.
//   npm run build && npm start
//   REEL_URL=http://localhost:3000/render/after-hours/overlay REEL_OUT=out/after-hours-overlay node scripts/render-matte.mjs
// Writes <REEL_OUT>.mov (ProRes 4444 + alpha) and <REEL_OUT>.webm (VP9 + alpha).
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");

const URL = process.env.REEL_URL ?? "http://localhost:3000/render/after-hours/overlay";
const OUT = (process.env.REEL_OUT ?? "out/after-hours-overlay").replace(/\.(mov|webm)$/, "");
const FPS = Number(process.env.REEL_FPS ?? 30);
const W = 1080, H = 1920;

mkdirSync("out", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto(URL, { waitUntil: "load" });
await page.waitForFunction(() => window.__reel);
await page.evaluate(() => Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(r, 4000))]));
const duration = await page.evaluate(() => window.__reel.duration);
const frames = Math.round(duration * FPS);

const ff = spawn(
  "ffmpeg",
  ["-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-framerate", String(FPS), "-i", "-",
   "-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-alpha_bits", "16", "-vendor", "apl0", `${OUT}.mov`],
  { stdio: ["pipe", "ignore", "inherit"] },
);
const py = spawn("python3", ["-I", fileURLToPath(new globalThis.URL("./matte.py", import.meta.url)), String(W), String(H)], {
  stdio: ["pipe", ff.stdin, "inherit"],
});

const bg = (c) => page.evaluate((c) => { document.documentElement.style.background = c; document.body.style.background = c; }, c);
const send = async (buf) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(buf.length);
  if (!py.stdin.write(len)) await new Promise((r) => py.stdin.once("drain", r));
  if (!py.stdin.write(buf)) await new Promise((r) => py.stdin.once("drain", r));
};
for (let f = 0; f < frames; f++) {
  await page.evaluate((t) => void window.__reel.tl.time(t, false), f / FPS);
  await bg("#000");
  await send(await page.screenshot({ type: "png" }));
  await bg("#fff");
  await send(await page.screenshot({ type: "png" }));
  if (f % 90 === 0) console.log(`frame ${f}/${frames}`);
}
py.stdin.end();
await new Promise((r) => py.on("close", r));
ff.stdin.end(); // the parent still holds this pipe open; ffmpeg only finishes once it closes
await new Promise((r) => (ff.exitCode !== null ? r() : ff.on("close", r)));
await browser.close();
console.log("wrote", `${OUT}.mov`);

// VP9 with alpha for the web / editors that read WebM.
await new Promise((r) =>
  spawn("ffmpeg", ["-y", "-i", `${OUT}.mov`, "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30",
    "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-auto-alt-ref", "0", `${OUT}.webm`], { stdio: "inherit" }).on("close", r),
);
console.log("wrote", `${OUT}.webm`);
