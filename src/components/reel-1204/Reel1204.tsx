"use client";

import { useRef, type ReactNode } from "react";
import { ArrowDown, Camera, Check, ChevronLeft, Images, Search, Sparkles } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import { AppIcon, NightRoom, Ost, Salon, Scene, Wordmark, Words } from "@/components/reel-1047/Reel1047";
import {
  AI_QUESTION,
  APPT,
  ASKS_FOLLOW_UP,
  BRAND as B,
  CLIENT_ANSWER,
  CLIENT_FULL,
  CLIENT_LINE,
  CLIENT_NAME,
  CUTS,
  NOTES,
  OST,
  PHOTO_COUNT,
  PHOTO_TAGS,
  QUESTION_STAMP,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
} from "./script";

/*
 * Script 2, "12:04am. 14 screenshots." Two modes, one timeline:
 *  - "full":    illustrated scenes (night room, camera roll, app screen, salon) + all graphics.
 *  - "overlay": graphics only on a transparent background, for the real stylist footage and
 *               screen recording. Phone frames and room art are dropped; screens float as cards.
 */
export type ReelMode = "full" | "overlay";

const mono = "font-brandmono";
const serif = "font-serif";

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

const HAIR = [
  ["#e6c79c", "#8b5a3c", "#3d2817"],
  ["#d4a574", "#7a4a2e", "#2f1d12"],
  ["#f0d9b8", "#a67c5a", "#4a311f"],
  ["#c89870", "#5e3b22", "#241310"],
  ["#e8d4a8", "#9a7244", "#3a2516"],
  ["#b8916a", "#6d4422", "#2a1810"],
  ["#dbc3a0", "#8a623f", "#322015"],
  ["#cfa67f", "#704325", "#1f120a"],
];

/** Hair-photo placeholder in the app's style (proto.jsx HairPhoto): gradient + silhouette + vignette. */
function HairPhoto({ seed, className, children, radius = 18 }: { seed: number; className?: string; children?: ReactNode; radius?: number }) {
  const p = HAIR[seed % HAIR.length];
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ borderRadius: radius, background: `linear-gradient(${135 + ((seed * 7) % 60)}deg, ${p[0]} 0%, ${p[1]} 50%, ${p[2]} 100%)` }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_40%,rgba(15,14,12,0.22)_100%)]" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {/* hair falling past the shoulders, face, shoulders */}
        <path
          d={`M 50 ${16 + (seed % 5)} C ${24 - (seed % 6)} ${16 + (seed % 5)}, ${22 - (seed % 8)} 50, ${18 + (seed % 10)} ${78 + ((seed * 7) % 18)} L ${82 - (seed % 10)} ${78 + ((seed * 7) % 18)} C ${78 + (seed % 8)} 50, ${76 + (seed % 6)} ${16 + (seed % 5)}, 50 ${16 + (seed % 5)} Z`}
          fill="rgba(15,14,12,0.28)"
        />
        <ellipse cx="50" cy="42" rx="11.5" ry="14.5" fill="rgba(244,214,188,0.62)" />
        <path d={`M 39 ${30 + (seed % 4)} Q 50 ${20 + (seed % 4)}, 61 ${30 + (seed % 4)} Q 56 26, 50 26 Q 44 26, 39 ${30 + (seed % 4)} Z`} fill="rgba(15,14,12,0.22)" />
        <path d="M 26 100 Q 30 72, 50 70 Q 70 72, 74 100 Z" fill="rgba(244,214,188,0.32)" />
      </svg>
      {children}
    </div>
  );
}

/** Non-hair camera-roll photos: the stuff she scrolls past. */
const PERSONAL = ["🐶", "🍝", "🌅", "👶", "🎂", "🏖️", "🧾", "🌮", "🐱", "🎄", "💐", "🚗", "☕", "🧁", "🏀", "🌵", "📄", "🍕", "🐾", "🎉"];
const PERSONAL_BG = ["#c9d8e8", "#f2d7c9", "#f6c58f", "#e4d4f0", "#f5e1a4", "#a9d6e5", "#e8e8e8", "#f3c9a0", "#d9e4c9", "#cfe3d4", "#f7cfd8", "#c7cbd6"];

function Avatar({ size = 64, seed = 2 }: { size?: number; seed?: number }) {
  const p = HAIR[seed % HAIR.length];
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full text-white", serif)}
      style={{ width: size, height: size, fontSize: size * 0.46, background: `radial-gradient(circle at 30% 25%, ${p[0]} 0%, ${p[1]} 60%, ${p[2]} 100%)` }}
    >
      {CLIENT_NAME[0]}
    </div>
  );
}

/** A 600x1240 device. Full mode: phone frame. Overlay mode: the screen alone as a floating card. */
function Device({ full, children, className, dark }: { full: boolean; children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={cn("dev absolute left-1/2 top-[640px] -ml-[300px] h-[1240px] w-[600px]", className)}>
      {full ? (
        <div className="absolute inset-0 rounded-[92px] p-[16px] shadow-[0_60px_140px_rgba(0,0,0,.55)] ring-[3px] ring-[#2c2622]" style={{ backgroundColor: B.ink }}>
          <div className={cn("screen relative h-full w-full overflow-hidden rounded-[78px]", dark ? "bg-black" : "bg-[#fdfcf8]")}>
            {children}
            <div className="absolute left-1/2 top-[22px] h-[46px] w-[170px] -translate-x-1/2 rounded-full bg-black" />
          </div>
        </div>
      ) : (
        <div className={cn("screen absolute inset-[16px] overflow-hidden rounded-[64px] shadow-[0_40px_90px_rgba(15,14,12,.35)]", dark ? "bg-[#0d0b0a]/90" : "bg-[#fdfcf8]")}>
          {children}
        </div>
      )}
    </div>
  );
}

function StatusBar({ dark }: { dark?: boolean }) {
  return (
    <div className="absolute inset-x-0 top-[26px] flex justify-between px-[52px] font-ui text-[26px] font-semibold" style={{ color: dark ? "#fff" : B.ink }}>
      <span>12:04</span>
      <span className="flex items-center gap-[8px]">
        <span className="h-[18px] w-[34px] rounded-[5px] border-[2px]" style={{ borderColor: dark ? "#fff" : B.ink }}>
          <span className="block h-full w-[30%]" style={{ backgroundColor: "#e5484d" }} />
        </span>
      </span>
    </div>
  );
}

/** Caption pill on top of each shot: script words, karaoke reveal. */
function Caption({ cls, text, hl }: { cls: string; text: string; hl: string[] }) {
  return (
    <div className="absolute inset-x-0 top-[210px] z-20 flex justify-center px-[60px]">
      <Ost className={cls}>
        <Words text={text} hl={hl} />
      </Ost>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function Reel1204({ autoplay = true, mode = "full", onReady }: { autoplay?: boolean; mode?: ReelMode; onReady?: (h: ReelHandle) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const full = mode === "full";

  useGSAP(
    () => {
      const sel = gsap.utils.selector(root);
      const q = (s: string) => {
        const r = sel(s);
        return r.length ? r : sel(".void");
      };
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      const ni = { immediateRender: false };

      tl.set(q(".scene"), { autoAlpha: 0 }, 0);
      tl.set(q(".ost, .w, .pop, .s1-ph, .s1-line, .s3-ph, .s3-toast, .s3-sheet, .s3-q, .s3-a, .tag, .typing, .s4-ph, .note, .s4-ready"), { autoAlpha: 0 }, 0);

      /* ---------- helpers ---------- */
      const scene = (id: string, start: number, end: number) => {
        const el = q(`[data-scene="${id}"]`);
        if (start <= 0) tl.set(el, { autoAlpha: 1, scale: 1, filter: "blur(0px)" }, 0);
        else tl.fromTo(el, { autoAlpha: 0, scale: 0.9, filter: "blur(16px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ...ni }, start - 0.12);
        tl.set(el, { filter: "none" }, Math.max(0, start + 0.34));
        if (end < REEL_DURATION)
          tl.fromTo(el, { filter: "blur(0px)" }, { autoAlpha: 0, scale: 1.12, filter: "blur(16px)", duration: 0.3, ease: "power2.in", ...ni }, end - 0.16);
      };
      const say = (s: string, t: number, per = 0.11) => {
        tl.fromTo(q(s), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, t);
        tl.fromTo(q(`${s} .w`), { autoAlpha: 0, y: 26, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.28, stagger: per, ...ni }, t + 0.06);
        tl.set(q(`${s} .w`), { filter: "none" }, t + 0.4 + per * 20);
      };
      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      const buzz = (s: string, t: number, reps = 7) => {
        tl.fromTo(q(s), { x: -8, rotation: -0.7 }, { x: 8, rotation: 0.7, duration: 0.04, repeat: reps, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.04 * (reps + 1));
      };
      const punch = (s: string, t: number, amt = 1.06) =>
        tl.fromTo(q(s), { scale: 1 }, { scale: amt, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out", ...ni }, t);

      CUTS.forEach((start, i) => {
        const end = CUTS[i + 1] ?? REEL_DURATION;
        tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.05, duration: end - start, ease: "none", ...ni }, start);
      });

      /* ===== S1 0–3 · 12:04am, 14 screenshots land one after another ===== */
      scene("s1", 0, 3);
      say(".s1-ost", 0.1, 0.1);
      tl.fromTo(q(".s1 .glow"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ...ni }, 0.15);
      // Photos machine-gun in, each with a tiny pop; counter ticks with them.
      tl.fromTo(q(".s1-ph"), { autoAlpha: 0, scale: 0.3, y: -60 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.2)", stagger: 0.085, ...ni }, 0.3);
      const counter = { n: 0 };
      tl.fromTo(
        counter,
        { n: 0 },
        {
          n: PHOTO_COUNT,
          duration: 0.085 * (PHOTO_COUNT - 1) + 0.1,
          ease: "none",
          ...ni,
          onUpdate: () => {
            const el = root.current?.querySelector(".s1-count-n");
            if (el) el.textContent = String(Math.round(counter.n));
          },
        },
        0.3,
      );
      pop(".s1-count", 0.3);
      buzz(".s1 .dev", 0.35, 23);
      punch(".s1-count", 1.5, 1.25);
      tl.fromTo(q(".s1-line"), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "0% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.8)", ...ni }, 1.7);
      buzz(".s1 .dev", 1.75, 5);
      tl.to(q(".s1 .dev"), { y: -40, scale: 1.04, duration: 1.0, ease: "power2.inOut" }, 1.9);

      /* ===== S2 3–8 · scrolling the camera roll, squinting ===== */
      scene("s2", 3, 8);
      say(".s2-ost", 3.15, 0.12);
      // Fast flick, blur while it flies, settle on the screenshots.
      tl.fromTo(q(".s2-roll"), { y: 0 }, { y: -2100, duration: 2.1, ease: "power2.inOut", ...ni }, 3.2);
      tl.fromTo(q(".s2-roll"), { filter: "blur(0px)" }, { filter: "blur(7px)", duration: 0.5, yoyo: true, repeat: 1, repeatDelay: 0.9, ease: "sine.inOut", ...ni }, 3.4);
      tl.set(q(".s2-roll"), { filter: "none" }, 5.4);
      tl.fromTo(q(".s2-roll"), { y: -2100 }, { y: -1850, duration: 0.5, ease: "power2.out", ...ni }, 5.35);
      tl.fromTo(q(".s2-roll"), { y: -1850 }, { y: -1960, duration: 0.6, ease: "power2.inOut", ...ni }, 5.9);
      pop(".s2-q", 5.55, 0.1);
      tl.fromTo(q(".s2-q"), { rotation: -8 }, { rotation: 8, duration: 0.3, yoyo: true, repeat: 5, ease: "sine.inOut", ...ni }, 5.9);
      pop(".s2-cand", 6.3, 0.12);
      pop(".s2-mag", 6.5);
      tl.fromTo(q(".s2-mag"), { x: -200 }, { x: 260, duration: 1.2, ease: "sine.inOut", ...ni }, 6.6);
      pop(".s2-squint", 6.9);

      /* ===== S3 8–15 · photos go to her profile, it asks the questions ===== */
      scene("s3", 8, 15);
      say(".s3-ost", 8.15, 0.16);
      tl.fromTo(q(".s3-ph"), { autoAlpha: 0, y: -520, scale: 0.4, rotation: -14 }, { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 0.5, ease: "back.out(1.4)", stagger: 0.07, ...ni }, 8.45);
      punch(".s3-count", 9.1, 1.18);
      tl.fromTo(q(".s3-toast"), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "back.out(2)", ...ni }, 9.25);
      tl.to(q(".s3-toast"), { autoAlpha: 0, y: 40, duration: 0.25 }, 10.15);
      if (ASKS_FOLLOW_UP) {
        tl.fromTo(q(".s3-sheet"), { autoAlpha: 1, yPercent: 105 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, ease: "power4.out", ...ni }, 10.3);
        tl.fromTo(q(".s3 .typing"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(2)", ...ni }, 10.6);
        tl.fromTo(q(".s3 .typing .dot"), { y: 0 }, { y: -9, duration: 0.16, yoyo: true, repeat: 3, stagger: 0.08, ease: "sine.inOut", ...ni }, 10.65);
        tl.to(q(".s3 .typing"), { autoAlpha: 0, scale: 0.6, duration: 0.12 }, 11.2);
        tl.fromTo(q(".s3-q"), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "100% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.8)", ...ni }, 11.25);
        tl.fromTo(q(".s3-a"), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "0% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.8)", ...ni }, 12.45);
        tl.to(q(".s3-sheet"), { yPercent: 105, duration: 0.45, ease: "power3.in" }, 13.35);
        tl.fromTo(q(".s3 .tag"), { autoAlpha: 0, scale: 2.2, rotation: -10 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.35, ease: "back.out(2.4)", stagger: 0.12, ...ni }, 13.75);
        tl.fromTo(q(".s3 .tagged"), { boxShadow: "0 0 0 0px rgba(0,0,0,0)" }, { boxShadow: "0 0 0 6px oklch(0.55 0.14 32)", duration: 0.2, stagger: 0.12, ...ni }, 13.75);
      }

      /* ===== S4 15–22 · before the appointment: photos + notes in one place ===== */
      scene("s4", 15, 22);
      tl.fromTo(q(".rays"), { rotation: 0 }, { rotation: 25, duration: 7.4, ease: "none", ...ni }, 14.9);
      pop(".s4-chip", 15.1);
      tl.fromTo(q(".s4-card"), { autoAlpha: 0, y: 280, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power4.out", ...ni }, 15.3);
      tl.fromTo(q(".s4-ph"), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)", stagger: 0.09, ...ni }, 15.75);
      tl.fromTo(q(".s4-ph .tag"), { autoAlpha: 0, scale: 2 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)", stagger: 0.09, ...ni }, 16.1);
      tl.fromTo(q(".note"), { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.28, ...ni }, 16.6);
      tl.fromTo(q(".note .ck"), { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(3)", stagger: 0.28, ...ni }, 16.75);
      say(".s4-ost", 17.4, 0.14);
      tl.fromTo(q(".s4-ready"), { autoAlpha: 0, scale: 2.4, rotation: -14 }, { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.4, ease: "back.out(2)", ...ni }, 18.9);
      punch(".s4-card", 19.0, 1.03);
      pop(".s4-spark", 19.0, 0.06);
      tl.to(q(".s4-card"), { y: -30, duration: 2.6, ease: "sine.inOut" }, 19.3);

      /* ===== S5 22–25 · title card ===== */
      scene("s5", 22, REEL_DURATION + 0.01);
      tl.fromTo(q(".s5-title .w"), { autoAlpha: 0, y: 60, filter: "blur(12px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.08, ...ni }, 22.1);
      tl.set(q(".s5-title .w"), { filter: "none" }, 23.0);
      tl.fromTo(q(".s5-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut", ...ni }, 22.7);
      pop(".s5-mark", 22.85);
      pop(".s5-cta", 23.1);
      tl.fromTo(q(".s5-cta svg"), { y: -6 }, { y: 8, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, 23.4);

      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root, dependencies: [mode] },
  );

  /* ---------- S2 camera roll: personal photos with her screenshots buried in them ---------- */
  const ROLL = Array.from({ length: 88 }, (_, i) => {
    const hair = [5, 17, 30, 41, 58, 62, 63, 66, 70, 71].includes(i);
    return hair ? { hair: true, seed: i } : { hair: false, e: PERSONAL[(i * 7) % PERSONAL.length], bg: PERSONAL_BG[(i * 5) % PERSONAL_BG.length] };
  });

  return (
    <div
      ref={root}
      data-mode={mode}
      className={cn("relative overflow-hidden font-ui text-white", full ? "bg-[#0a0706]" : "bg-transparent")}
      style={{ width: REEL_WIDTH, height: REEL_HEIGHT }}
    >
      <div className="void hidden" />
      <div className="cam absolute inset-0">
        {/* ---------------- S1 · 0–3 · 12:04am ---------------- */}
        <Scene id="s1" className="s1">
          {full && <NightRoom />}
          <Device full={full} dark className="top-[560px]">
            {full && <StatusBar dark />}
            <div className="absolute inset-x-0 top-[86px] flex items-center gap-[14px] border-b border-white/10 px-[24px] pb-[18px]">
              <ChevronLeft size={40} className="text-white" />
              <Avatar size={64} />
              <div>
                <div className="text-[30px] font-bold text-white">{CLIENT_NAME.toLowerCase()}</div>
                <div className="text-[22px] text-white/55">Active now</div>
              </div>
            </div>
            <div className="absolute inset-x-0 top-[200px] text-center text-[22px] font-semibold text-white/50">12:04 AM</div>
            <div className="absolute left-[24px] top-[246px] grid w-[520px] grid-cols-4 gap-[8px]">
              {Array.from({ length: PHOTO_COUNT }, (_, i) => (
                <HairPhoto key={i} seed={i * 3 + 1} radius={14} className="s1-ph h-[150px]" />
              ))}
            </div>
            <div className="s1-line absolute left-[24px] top-[900px] max-w-[480px] rounded-[34px] rounded-bl-[10px] bg-[#2a2522] px-[28px] py-[18px] text-[32px] font-medium leading-[1.3] text-white">
              {CLIENT_LINE}
            </div>
          </Device>
          <div className="s1-count pop absolute right-[90px] top-[500px] z-10 flex items-center gap-[12px] rounded-full px-[28px] py-[14px] text-[48px] font-black text-white shadow-[0_16px_40px_rgba(0,0,0,.4)]" style={{ backgroundColor: B.copper }}>
            <Camera size={44} strokeWidth={2.5} />
            <span className="s1-count-n tabular-nums">0</span>
          </div>
          <Caption cls="s1-ost" text={OST.hook} hl={["12:04am", "14"]} />
        </Scene>

        {/* ---------------- S2 · 3–8 · camera roll ---------------- */}
        <Scene id="s2" className="s2">
          {full && (
            <>
              <NightRoom />
              <Device full className="top-[560px]">
                <StatusBar />
                <div className="absolute inset-x-0 top-[80px] z-10 flex items-end justify-between bg-[#fdfcf8]/95 px-[30px] pb-[14px] pt-[10px]" style={{ color: B.ink }}>
                  <div className="text-[44px] font-bold">Recents</div>
                  <div className="text-[24px] font-semibold" style={{ color: B.inkSoft }}>
                    8,214 photos
                  </div>
                </div>
                <div className="s2-roll absolute inset-x-0 top-[170px] grid grid-cols-4 gap-[4px]">
                  {ROLL.map((r, i) =>
                    r.hair ? (
                      <HairPhoto key={i} seed={r.seed!} radius={0} className="aspect-square" />
                    ) : (
                      <div key={i} className="grid aspect-square place-items-center text-[64px]" style={{ backgroundColor: r.bg }}>
                        {r.e}
                      </div>
                    ),
                  )}
                </div>
              </Device>
            </>
          )}
          {/* three near-identical screenshots: which one? */}
          <div className={cn("absolute inset-x-0 flex justify-center gap-[26px]", full ? "top-[1500px]" : "top-[1380px]")}>
            {[2, 6, 4].map((s, i) => (
              <HairPhoto key={i} seed={s} className="s2-cand pop h-[300px] w-[230px] shadow-[0_24px_60px_rgba(0,0,0,.45)] ring-[6px] ring-white">
                <div className={cn("s2-q pop absolute right-[12px] top-[12px] grid h-[64px] w-[64px] place-items-center rounded-full text-[40px] font-black text-white", serif)} style={{ backgroundColor: B.copper }}>
                  ?
                </div>
              </HairPhoto>
            ))}
          </div>
          <div className={cn("s2-mag pop absolute left-1/2 -ml-[90px] grid h-[180px] w-[180px] place-items-center rounded-full border-[10px] border-white bg-white/20 backdrop-blur-sm", full ? "top-[1560px]" : "top-[1440px]")}>
            <Search size={90} strokeWidth={2.5} className="text-white" />
          </div>
          <div className="s2-squint pop absolute left-[80px] top-[520px] text-[150px] leading-none">🤨</div>
          <Caption cls="s2-ost" text={OST.which} hl={["Which", "one"]} />
        </Scene>

        {/* ---------------- S3 · 8–15 · her profile in the app ---------------- */}
        <Scene id="s3" className="s3">
          {full && <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 60%, ${B.copperDeep} 0%, #2a1a14 45%, #0a0706 80%)` }} />}
          <Device full={full} className="top-[560px]">
            {full && <StatusBar />}
            <div className="absolute inset-x-0 top-[80px] flex items-center gap-[14px] border-b px-[22px] pb-[18px]" style={{ borderColor: B.rule, color: B.ink }}>
              <ChevronLeft size={40} />
              <Avatar size={78} />
              <div className="min-w-0 flex-1">
                <div className="text-[34px] font-bold">{CLIENT_FULL}</div>
                <div className="text-[22px]" style={{ color: B.inkSoft }}>
                  {APPT}
                </div>
              </div>
              <AppIcon size={56} />
            </div>
            <div className="absolute inset-x-[22px] top-[214px] flex items-center justify-between" style={{ color: B.ink }}>
              <div className={cn("flex items-center gap-[10px] text-[22px] font-bold tracking-[0.08em]", mono)} style={{ color: B.copperDeep }}>
                <Images size={26} /> INSPO
              </div>
              <div className={cn("s3-count rounded-full px-[16px] py-[4px] text-[20px] font-bold text-white", mono)} style={{ backgroundColor: B.copper }}>
                {PHOTO_COUNT} NEW
              </div>
            </div>
            <div className="absolute inset-x-[22px] top-[268px] grid grid-cols-3 gap-[10px]">
              {Array.from({ length: 9 }, (_, i) => {
                const tag = PHOTO_TAGS[i];
                return (
                  <HairPhoto key={i} seed={i * 3 + 1} radius={16} className={cn("s3-ph h-[214px]", tag && ASKS_FOLLOW_UP && "tagged")}>
                    <div className={cn("absolute left-[8px] top-[8px] rounded-[6px] bg-white/90 px-[8px] py-[2px] text-[16px] font-bold", mono)} style={{ color: B.ink }}>
                      {i + 1}
                    </div>
                    {i === 8 && <div className="absolute inset-0 grid place-items-center bg-black/45 text-[56px] font-bold text-white">+{PHOTO_COUNT - 8}</div>}
                    {tag && ASKS_FOLLOW_UP && (
                      <div className={cn("tag absolute inset-x-[8px] bottom-[8px] rounded-[8px] py-[6px] text-center text-[17px] font-bold tracking-[0.04em] text-white", mono)} style={{ backgroundColor: tag === "CUT" ? B.ink : B.copper }}>
                        {tag}
                      </div>
                    )}
                  </HairPhoto>
                );
              })}
            </div>
            <div className="s3-toast absolute inset-x-[40px] top-[1000px] flex items-center gap-[14px] rounded-[26px] px-[26px] py-[20px] text-[25px] font-semibold text-white shadow-[0_20px_40px_rgba(15,14,12,.3)]" style={{ backgroundColor: B.ink }}>
              <Check size={30} strokeWidth={3} style={{ color: "oklch(0.8 0.12 145)" }} /> {PHOTO_COUNT} saved to {CLIENT_NAME}’s profile
            </div>
            {ASKS_FOLLOW_UP && (
              <div className="s3-sheet absolute inset-x-0 bottom-0 flex h-[640px] flex-col gap-[18px] rounded-t-[44px] border-t px-[22px] pt-[22px] shadow-[0_-20px_50px_rgba(15,14,12,.16)]" style={{ backgroundColor: B.appBg, borderColor: B.rule, color: B.ink }}>
                <div className="mx-auto h-[8px] w-[90px] rounded-full" style={{ backgroundColor: B.ruleHard }} />
                <div className="flex items-center gap-[10px] text-[22px]" style={{ color: B.inkSoft }}>
                  <span className="h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
                  Messages · AI replying in your tone
                </div>
                <div className="typing flex justify-end">
                  <div className="flex gap-[9px] rounded-[30px] rounded-br-[8px] border-[3px] border-dashed px-[26px] py-[20px]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper }}>
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="dot block h-[14px] w-[14px] rounded-full" style={{ backgroundColor: B.copper }} />
                    ))}
                  </div>
                </div>
                <div className="s3-q -mt-[86px] flex flex-col items-end gap-[6px]">
                  <div className="max-w-[92%] rounded-[30px] rounded-br-[8px] border-[3px] border-dashed px-[24px] py-[16px] text-[31px] font-medium leading-[1.3]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper }}>
                    <div className={cn("mb-[4px] text-[17px] font-bold tracking-[0.06em]", mono)} style={{ color: B.copperDeep }}>
                      AI · SENT AS YOU
                    </div>
                    {AI_QUESTION}
                  </div>
                  <div className="flex items-center gap-[6px] px-2 text-[19px] font-semibold" style={{ color: B.inkSoft }}>
                    <Check size={18} strokeWidth={3} /> {QUESTION_STAMP}
                  </div>
                </div>
                <div className="s3-a max-w-[86%] rounded-[30px] rounded-bl-[8px] border px-[24px] py-[16px] text-[31px] font-medium leading-[1.3]" style={{ backgroundColor: "#f1ede2", borderColor: "rgba(26,22,18,0.08)" }}>
                  {CLIENT_ANSWER}
                </div>
              </div>
            )}
          </Device>
          <Caption cls="s3-ost" text={OST.now} hl={["her", "profile", "questions"]} />
        </Scene>

        {/* ---------------- S4 · 15–22 · open her profile before the appointment ---------------- */}
        <Scene id="s4" className="s4">
          {full && <Salon />}
          <div className="absolute inset-x-0 top-[470px] flex justify-center">
            <div className={cn("s4-chip pop rounded-full px-[30px] py-[12px] text-[28px] font-bold tracking-[0.08em] text-white", mono)} style={{ backgroundColor: "rgba(15,14,12,0.78)" }}>
              BEFORE HER 2:30
            </div>
          </div>
          <div className="s4-card absolute left-[90px] top-[580px] w-[900px] rounded-[48px] border p-[44px] font-ui shadow-[0_40px_80px_rgba(15,14,12,.25)]" style={{ backgroundColor: "#fff", borderColor: B.rule, color: B.ink }}>
            <div className="flex items-center gap-[20px]">
              <Avatar size={96} />
              <div className="flex-1">
                <div className="text-[44px] font-bold leading-tight">{CLIENT_FULL}</div>
                <div className="text-[28px]" style={{ color: B.inkSoft }}>
                  {APPT}
                </div>
              </div>
              <AppIcon size={72} />
            </div>
            <div className={cn("mt-[34px] flex items-center gap-[10px] text-[24px] font-bold tracking-[0.08em]", mono)} style={{ color: B.copperDeep }}>
              <Images size={28} /> INSPO · {PHOTO_COUNT}
            </div>
            <div className="mt-[16px] grid grid-cols-4 gap-[14px]">
              {[0, 1, 4, 6].map((i) => (
                <HairPhoto key={i} seed={i * 3 + 1} className="s4-ph h-[250px]">
                  <div className={cn("absolute left-[10px] top-[10px] rounded-[6px] bg-white/90 px-[8px] py-[2px] text-[18px] font-bold", mono)}>{i + 1}</div>
                  <div className={cn("tag absolute inset-x-[10px] bottom-[10px] rounded-[8px] py-[6px] text-center text-[17px] font-bold text-white", mono)} style={{ backgroundColor: PHOTO_TAGS[i] === "CUT" ? B.ink : B.copper }}>
                    {PHOTO_TAGS[i]}
                  </div>
                </HairPhoto>
              ))}
            </div>
            <div className={cn("mt-[34px] text-[24px] font-bold tracking-[0.08em]", mono)} style={{ color: B.copperDeep }}>
              NOTES
            </div>
            <div className="mt-[14px] flex flex-col gap-[14px]">
              {NOTES.map(([k, v]) => (
                <div key={k} className="note flex items-center gap-[18px] rounded-[22px] px-[24px] py-[18px] text-[34px]" style={{ backgroundColor: B.copperTint }}>
                  <span className="ck grid h-[44px] w-[44px] shrink-0 place-items-center rounded-full text-white" style={{ backgroundColor: B.forest }}>
                    <Check size={28} strokeWidth={3.5} />
                  </span>
                  <b>{k}:</b> <span style={{ color: B.inkSoft }}>{v}</span>
                </div>
              ))}
            </div>
            <div className="s4-ready absolute -right-[30px] -top-[40px] rounded-[20px] border-[5px] px-[24px] py-[10px] text-[34px] font-black tracking-[0.06em]" style={{ borderColor: B.forest, color: B.forest, backgroundColor: "#fff" }}>
              PREPPED ✓
            </div>
            {[
              [-50, 300],
              [940, 520],
              [-40, 900],
              [930, 120],
            ].map(([x, y], i) => (
              <Sparkles key={i} size={64} className="s4-spark pop absolute" style={{ left: x, top: y, color: B.copper }} />
            ))}
          </div>
          <Caption cls="s4-ost" text={OST.walkIn} hl={["knowing"]} />
        </Scene>

        {/* ---------------- S5 · 22–25 title card ---------------- */}
        <Scene id="s5" className="bg-[radial-gradient(circle_at_50%_35%,#fbfaf7_0%,#f5f0e6_70%,#ece3d2_100%)]">
          <div className="absolute inset-x-0 top-[500px] flex flex-col items-center px-[80px] text-center" style={{ color: B.ink }}>
            <div className={cn("s5-title text-[150px] leading-[0.98] tracking-[-0.025em]", serif)}>
              <Words text={OST.title} hl={["DMs"]} hlColor={B.copperDeep} italic={["digging", "through"]} />
            </div>
            <div className="s5-line mt-[56px] h-[6px] w-[300px] origin-left rounded-full" style={{ backgroundColor: B.copper }} />
            <div className="s5-mark pop mt-[64px]">
              <Wordmark size={92} />
            </div>
            <div className="s5-cta pop mt-[60px] flex items-center gap-[16px] rounded-full px-[46px] py-[24px] text-[46px] font-bold text-white" style={{ backgroundColor: B.ink }}>
              {OST.cta} <ArrowDown size={44} strokeWidth={3} />
            </div>
          </div>
        </Scene>
      </div>
    </div>
  );
}
