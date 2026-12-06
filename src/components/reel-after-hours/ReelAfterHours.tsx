"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, Bell, Check, Moon, Sun, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import {
  AI_REPLY,
  AI_STAMP,
  BEATS,
  BRAND as B,
  CAPTION_CHUNKS,
  CLIENT_NAME,
  CLIENT_TEXT,
  CUTS,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  TRIAGE,
  TRIAGE_RULE,
} from "./script";

/*
 * Script 6, "Everyone says stop answering after hours". Two modes, one timeline:
 *  - "overlay": graphics only on a transparent page, for the stylist's phone-selfie footage.
 *               On-screen lines sit at the top, small UI cards in the lower third, captions
 *               below them; the middle of the frame stays clear for the face.
 *  - "full":    the same graphics, larger, over illustrated backgrounds, for posting without footage.
 * Brand: cHairsideAI (ink / warm paper / copper, Instrument Serif + Inter + JetBrains Mono).
 * No preserve-3d anywhere: CSS filter + preserve-3d hangs headless Chromium.
 */
export type ReelMode = "full" | "overlay";

const serif = "font-serif";
const mono = "font-brandmono";

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

const bare = (w: string) => w.replace(/[.,!?:]/g, "");

/** Words split into spans so the timeline can reveal them one at a time. */
function Words({ text, hl = [], hlColor = B.copperLight, italic = [] }: { text: string; hl?: string[]; hlColor?: string; italic?: string[] }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className={cn("w mr-[0.26em] inline-block last:mr-0", italic.includes(bare(w)) && "italic")}
          style={hl.includes(bare(w)) ? { color: hlColor } : undefined}
        >
          {w}
        </span>
      ))}
    </>
  );
}

/** On-screen text: bold type on an ink pill, readable over any footage. */
function Ost({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "ost max-w-[920px] text-balance rounded-[30px] px-[40px] py-[22px] text-center font-ui text-[66px] font-bold leading-[1.1] tracking-[-0.02em] text-white shadow-[0_20px_40px_rgba(15,14,12,.18)]",
        className,
      )}
      style={{ backgroundColor: "rgba(15,14,12,0.78)" }}
    >
      {children}
    </div>
  );
}

function Scene({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <div data-scene={id} className={cn("scene invisible absolute inset-0", className)}>
      {children}
    </div>
  );
}

/** Design area for each scene's UI (840 x 600). Bigger and higher in full mode. */
function Stage({ full, children, className }: { full: boolean; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("stage absolute left-1/2 h-[600px] w-[840px]", className)}
      style={{
        top: full ? 640 : 975,
        marginLeft: -420,
        transform: `scale(${full ? 1.15 : 0.74})`,
        transformOrigin: "50% 0%",
      }}
    >
      {children}
    </div>
  );
}

/** The cHairsideAI app icon: copper gradient with italic c + roman H. */
function AppIcon({ size = 64 }: { size?: number }) {
  return (
    <div
      className="relative grid shrink-0 place-items-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.23,
        background: "linear-gradient(160deg, oklch(0.42 0.13 32) 0%, oklch(0.32 0.1 25) 70%, oklch(0.22 0.08 22) 100%)",
      }}
    >
      <div className="absolute -left-[25%] -top-[30%] h-[80%] w-[80%] rounded-full bg-[radial-gradient(circle,oklch(0.85_0.06_60/.5),transparent_70%)]" />
      <div className={cn("relative flex items-baseline leading-none", serif)}>
        <span className="italic text-white" style={{ fontSize: size * 0.56 }}>
          c
        </span>
        <span style={{ fontSize: size * 0.48, color: "oklch(0.85 0.05 60)" }}>H</span>
      </div>
    </div>
  );
}

/** The wordmark: italic c · roman HAIR in copper-deep · italic side · mono AI. */
function Wordmark({ size = 80 }: { size?: number }) {
  return (
    <div className={cn("flex items-baseline leading-none", serif)} style={{ color: B.ink }}>
      <span className="italic" style={{ fontSize: size * 1.18 }}>
        c
      </span>
      <span style={{ fontSize: size, margin: `0 ${size * 0.03}px`, color: B.copperDeep }}>HAIR</span>
      <span className="italic" style={{ fontSize: size }}>
        side
      </span>
      <span className={cn(mono, "font-bold")} style={{ fontSize: size * 0.16, marginLeft: size * 0.16, letterSpacing: size * 0.012, color: B.inkLight }}>
        AI
      </span>
    </div>
  );
}

function Avatar({ name, size = 64, tone = "oklch(0.92 0.05 60)" }: { name: string; size?: number; tone?: string }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-ui font-bold" style={{ width: size, height: size, fontSize: size * 0.42, background: tone, color: B.ink }}>
      {name[0]}
    </div>
  );
}

function InBubble({ children, className, stamp, stampClass }: { children: ReactNode; className?: string; stamp?: ReactNode; stampClass?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-[8px]", className)}>
      <div className="rounded-[34px] rounded-bl-[10px] border px-[30px] py-[18px] font-ui text-[36px] font-medium leading-[1.3]" style={{ backgroundColor: "#f1ede2", borderColor: "rgba(26,22,18,0.08)", color: B.ink }}>
        {children}
      </div>
      {stamp && <div className={cn("rounded-full px-[14px] py-[2px] font-ui text-[22px] font-semibold", stampClass)}>{stamp}</div>}
    </div>
  );
}

/** The app's AI-sent bubble: warm-soft fill, dashed copper border, "AI · SENT AS YOU". */
function AiBubble({ children, className, stamp }: { children: ReactNode; className?: string; stamp?: string }) {
  return (
    <div className={cn("flex flex-col items-end gap-[8px]", className)}>
      <div className="max-w-[92%] rounded-[34px] rounded-br-[10px] border-[3px] border-dashed px-[30px] py-[16px] font-ui text-[34px] font-medium leading-[1.28]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.ink }}>
        <div className={cn(mono, "mb-[4px] text-[19px] font-bold tracking-[0.06em]")} style={{ color: B.copperDeep }}>
          AI · SENT AS YOU
        </div>
        {children}
      </div>
      {stamp && (
        <div className="flex items-center gap-2 px-3 font-ui text-[22px] font-semibold" style={{ color: B.inkSoft }}>
          <Check size={22} strokeWidth={3} /> {stamp}
        </div>
      )}
    </div>
  );
}

function Typing({ className }: { className?: string }) {
  return (
    <div className={cn("typing flex justify-end", className)}>
      <div className="flex gap-[10px] rounded-[34px] rounded-br-[10px] border-[3px] border-dashed px-[30px] py-[22px]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="dot block h-[16px] w-[16px] rounded-full" style={{ backgroundColor: B.copper }} />
        ))}
      </div>
    </div>
  );
}

/** White UI card with the brand's soft shadow. */
function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("rounded-[44px] border font-ui shadow-[0_30px_70px_rgba(15,14,12,.28)]", className)} style={{ backgroundColor: "#fff", borderColor: B.rule, color: B.ink, ...style }}>
      {children}
    </div>
  );
}

function Eyebrow({ children, className, color = B.copperDeep }: { children: ReactNode; className?: string; color?: string }) {
  return (
    <div className={cn(mono, "text-[22px] font-bold tracking-[0.1em]", className)} style={{ color }}>
      {children}
    </div>
  );
}

/** Copper stamp with an X, for "Neither is great." */
function XStamp({ className }: { className?: string }) {
  return (
    <div className={cn("xstamp pop absolute left-1/2 top-[210px] -ml-[90px] grid h-[180px] w-[180px] place-items-center rounded-full border-[8px] border-white shadow-[0_20px_40px_rgba(15,14,12,.35)]", className)} style={{ backgroundColor: B.copperDeep }}>
      <X size={110} strokeWidth={3.2} color="#fff" />
    </div>
  );
}

/* ---------- illustrated backgrounds (full mode only) ---------- */

function NightBg({ className }: { className?: string }) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden bg-gradient-to-b from-[#1d1512] via-[#130e0c] to-[#0a0706]", className)}>
      <div className="absolute inset-0 opacity-[.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:90px_90px]" />
      <div className="glow absolute left-1/2 top-[1000px] h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.55_0.14_32/.42)_0%,oklch(0.42_0.13_32/.14)_38%,transparent_66%)]" />
      <div className="absolute right-[110px] top-[120px] h-[110px] w-[110px] rounded-full bg-[#f5f0e6] shadow-[0_0_90px_30px_rgba(245,240,230,.18)]" />
      {[
        [90, 150],
        [260, 330],
        [520, 120],
        [700, 380],
        [160, 520],
        [930, 560],
      ].map(([x, y], i) => (
        <span key={i} className="absolute h-[6px] w-[6px] rounded-full bg-white/70" style={{ left: x, top: y }} />
      ))}
    </div>
  );
}

function DayBg({ className }: { className?: string }) {
  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)} style={{ background: `linear-gradient(180deg, ${B.bg} 0%, ${B.warm} 50%, oklch(0.88 0.05 50) 100%)` }}>
      <div className="rays absolute -left-[400px] -top-[500px] h-[1600px] w-[1600px] bg-[repeating-conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,.55)_0_6deg,transparent_6deg_16deg)] [mask-image:radial-gradient(circle,black_10%,transparent_65%)]" />
      <div className="absolute -right-[80px] top-[90px] h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,#fff6dc_0%,#ffe7b0_45%,transparent_70%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function ReelAfterHours({
  autoplay = true,
  mode = "full",
  onReady,
}: {
  autoplay?: boolean;
  mode?: ReelMode;
  onReady?: (h: ReelHandle) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const full = mode === "full";

  useGSAP(
    () => {
      const sel = gsap.utils.selector(root);
      // Selectors that only exist in one mode resolve to a hidden dummy instead of warning.
      const q = (s: string) => {
        const r = sel(s);
        return r.length ? r : sel(".void");
      };
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      const ni = { immediateRender: false };

      tl.set(q(".scene"), { autoAlpha: 0 }, 0);
      tl.set(q(".ost, .w, .pop, .typing, .cap, .s4-thread, .s4-triage, .row, .chip"), { autoAlpha: 0 }, 0);
      // Elements whose first tween starts later must still start hidden.
      tl.set(q(".day, .needs-ring, .s4-in, .s4-reply, .s5-mark, .s5-sub, .ghost, .n, .t-b, .sun, .count-b, .count-c"), { autoAlpha: 0 }, 0);
      tl.set(q(".unread"), { scale: 0 }, 0);
      tl.set(q(".s5-line"), { scaleX: 0 }, 0);

      /* ---------- helpers ---------- */
      // Soft push-through cut: outgoing shot pushes past the lens and blurs; incoming settles in.
      const scene = (id: string, start: number, end: number) => {
        const el = q(`[data-scene="${id}"]`);
        if (start <= 0) tl.set(el, { autoAlpha: 1, scale: 1, filter: "blur(0px)" }, 0);
        else tl.fromTo(el, { autoAlpha: 0, scale: 0.9, filter: "blur(16px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ...ni }, start - 0.12);
        tl.set(el, { filter: "none" }, Math.max(0, start + 0.34));
        if (end < REEL_DURATION)
          tl.fromTo(el, { filter: "blur(0px)" }, { autoAlpha: 0, scale: 1.12, filter: "blur(16px)", duration: 0.3, ease: "power2.in", ...ni }, end - 0.16);
      };
      // Pill in, then words land one by one with a soft upward pop (or at given times).
      const say = (s: string, t: number, per: number | number[] = 0.11) => {
        tl.fromTo(q(s), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, t);
        const from = { autoAlpha: 0, y: 26, filter: "blur(8px)" };
        const to = { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.28, ...ni };
        if (Array.isArray(per)) q(`${s} .w`).forEach((w, i) => tl.fromTo(w, from, { ...to }, per[i] ?? t));
        else tl.fromTo(q(`${s} .w`), from, { ...to, stagger: per }, t + 0.06);
      };
      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      const buzz = (s: string, t: number, reps = 9) => {
        tl.fromTo(q(s), { x: -8, rotation: -0.8 }, { x: 8, rotation: 0.8, duration: 0.045, repeat: reps, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.045 * (reps + 1));
      };
      const pulse = (s: string, t: number, k = 1.08) => tl.fromTo(q(s), { scale: 1 }, { scale: k, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, t);

      // Slow push-in per shot (full mode only; overlay graphics stay put over the footage).
      if (full)
        CUTS.forEach((start, i) => {
          const end = CUTS[i + 1] ?? REEL_DURATION;
          tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.05, duration: end - start, ease: "none", ...ni }, start);
        });

      /* ---------- captions (spoken words), beats 1–4; beat 0 is the big on-screen line ---------- */
      CAPTION_CHUNKS.forEach((c, i) => {
        if (c.beat === 0) return;
        const el = q(`.cap-${i}`);
        tl.fromTo(el, { autoAlpha: 0, y: 18, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.16, ...ni }, c.start - 0.04);
        tl.set(el, { autoAlpha: 0 }, c.end);
        q(`.cap-${i} .cw`).forEach((w, j) => {
          tl.set(w, { color: B.copperLight }, c.words[j].t);
          if (j < c.words.length - 1) tl.set(w, { color: "#fff" }, c.words[j + 1].t);
        });
      });

      /* ===== S1 0–3 · everyone says ===== */
      scene("s1", 0, 3);
      const beat0 = CAPTION_CHUNKS.filter((c) => c.beat === 0).flatMap((c) => c.words.map((w) => w.t));
      say(".s1-ost", 0.05, beat0);
      pop(".s1-tip", 0.55, 0.38);
      tl.fromTo(q(".s1-tip"), { rotation: 0 }, { rotation: (i: number) => [-3, 2.5, -1.5][i], duration: 0.5, ...ni }, 0.6);
      pop(".s1-dnd", 2.05);
      tl.fromTo(q(".s1-dnd .knob"), { x: 0 }, { x: 52, duration: 0.25, ease: "power2.inOut", ...ni }, 2.35);
      // Hex, not oklch: GSAP mis-interpolates oklch() colours (flashes neon red).
      tl.fromTo(q(".s1-dnd .track"), { backgroundColor: "#5a524c" }, { backgroundColor: "#b0503c", duration: 0.25, ...ni }, 2.35);
      pulse(".s1-ost .w:last-child", 2.4, 1.12);

      /* ===== S2 3–12 · the 9pm text that waits till noon ===== */
      scene("s2", 3, 12);
      say(".s2-ost", 3.2, 0.12);
      pop(".s2-text", 5.3);
      buzz(".s2-text", 5.55, 7);
      pop(".s2-clock", 6.35);
      tl.fromTo(q(".s2-clock .min"), { rotation: 12 }, { rotation: 12 + 360 * 15 - 12, duration: 1.6, ease: "power2.inOut", ...ni }, 6.75);
      tl.fromTo(q(".s2-clock .hr"), { rotation: 270 }, { rotation: 360 + 360, duration: 1.6, ease: "power2.inOut", ...ni }, 6.75);
      tl.fromTo(q(".s2-clock .t-a, .s2-clock .moon"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2, ...ni }, 7.95);
      tl.fromTo(q(".s2-clock .t-b, .s2-clock .sun"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, ...ni }, 8.0);
      tl.fromTo(q(".s2 .day"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: "power1.inOut", ...ni }, 7.4);
      pop(".s2-noreply", 8.35);
      pop(".s2-think", 9.4);
      tl.fromTo(q(".s2-think .tdot"), { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.2, stagger: 0.1, ...ni }, 9.3);
      tl.fromTo(q(".s2-think"), { y: 0 }, { y: -12, duration: 0.7, yoyo: true, repeat: 2, ease: "sine.inOut", ...ni }, 9.95);
      pulse(".s2-ost .w:last-child", 10.9, 1.14);

      /* ===== S3 12–22 · on call or silent ===== */
      scene("s3", 12, 22);
      say(".s3-ost", 12.2, 0.14);
      pop(".s3-oncall", 14.5);
      tl.fromTo(q(".s3-oncall .n"), { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.42, ease: "back.out(2)", ...ni }, 14.8);
      buzz(".s3-oncall .ph", 14.85, 5);
      buzz(".s3-oncall .ph", 15.27, 5);
      buzz(".s3-oncall .ph", 15.69, 5);
      tl.fromTo(q(".s3-oncall .bell"), { rotation: -18 }, { rotation: 18, duration: 0.09, repeat: 15, yoyo: true, ease: "sine.inOut", ...ni }, 14.8);
      tl.to(q(".s3-oncall .bell"), { rotation: 0, duration: 0.1 }, 16.25);
      pop(".s3-silent", 16.75);
      tl.fromTo(q(".s3-silent .unread"), { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(3)", ...ni }, 17.3);
      tl.fromTo(q(".s3-silent .count-a"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 17.85);
      tl.fromTo(q(".s3-silent .count-b"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ...ni }, 17.85);
      tl.fromTo(q(".s3-silent .count-b"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 18.25);
      tl.fromTo(q(".s3-silent .count-c"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ...ni }, 18.25);
      tl.fromTo(q(".s3-silent .ghost"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, ...ni }, 17.6);
      // "Neither is great."
      tl.to(q(".s3-oncall .body, .s3-silent .body"), { autoAlpha: 0.45, duration: 0.3 }, 18.85);
      pop(".s3-oncall .xstamp", 18.9);
      pop(".s3-silent .xstamp", 19.2);
      pulse(".s3-oncall, .s3-silent", 19.9, 0.97);

      /* ===== S4 22–30 · a third option: the work number ===== */
      scene("s4", 22, 30);
      say(".s4-ost", 22.2, 0.14);
      tl.fromTo(q(".s4-thread"), { autoAlpha: 0, x: 500, rotation: 6 }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.65, ease: "power4.out", ...ni }, 22.75);
      tl.fromTo(q(".s4-in"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 23.4);
      tl.fromTo(q(".s4 .typing"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", ...ni }, 24.0);
      tl.fromTo(q(".s4 .typing .dot"), { y: 0 }, { y: -10, duration: 0.16, yoyo: true, repeat: 5, stagger: 0.08, ease: "sine.inOut", ...ni }, 24.05);
      tl.to(q(".s4 .typing"), { autoAlpha: 0, scale: 0.6, duration: 0.12 }, 24.95);
      tl.fromTo(q(".s4-reply"), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "100% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.8)", ...ni }, 25.0);
      pulse(".s4-reply", 25.9, 1.04);
      // "You only deal with what needs you."
      tl.to(q(".s4-thread"), { autoAlpha: 0, x: -500, rotation: -5, duration: 0.4, ease: "power2.in" }, 26.45);
      tl.fromTo(q(".s4-triage"), { autoAlpha: 0, y: 120, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ...ni }, 26.65);
      tl.fromTo(q(".s4-triage .row"), { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.14, ...ni }, 26.9);
      tl.fromTo(q(".s4-triage .chip"), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.14, ease: "back.out(2.4)", ...ni }, 27.3);
      tl.to(q(".s4-triage .row.done"), { autoAlpha: 0.4, duration: 0.3 }, 28.35);
      tl.fromTo(q(".s4-triage .row.needs"), { scale: 1 }, { scale: 1.06, duration: 0.3, ease: "back.out(2)", ...ni }, 28.4);
      tl.fromTo(q(".s4-triage .needs-ring"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ...ni }, 28.4);
      pulse(".s4-triage .row.needs .chip", 28.75, 1.15);

      /* ===== S5 30–35 · building it, link in bio ===== */
      scene("s5", 30, REEL_DURATION + 0.01);
      pop(".s5-icon", 30.2);
      tl.fromTo(q(".s5-mark"), { autoAlpha: 0, y: 40, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.5, ...ni }, 30.45);
      tl.set(q(".s5-mark"), { filter: "none" }, 31.0);
      tl.fromTo(q(".s5-sub"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, ...ni }, 30.8);
      tl.fromTo(q(".s5-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut", ...ni }, 30.7);
      say(".s5-ost", 31.6, 0.12);
      tl.fromTo(q(".s5-ost svg"), { y: -6 }, { y: 10, duration: 0.32, yoyo: true, repeat: 7, ease: "sine.inOut", ...ni }, 32.0);

      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root, dependencies: [mode] },
  );

  const ostTop = "absolute inset-x-0 top-[230px] flex justify-center px-[60px]";
  const dark = full; // stamps etc. sit on dark backgrounds in full mode

  return (
    <div
      ref={root}
      data-mode={mode}
      className={cn("relative overflow-hidden font-ui text-white", full ? "bg-[#0a0706]" : "bg-transparent")}
      style={{ width: REEL_WIDTH, height: REEL_HEIGHT }}
    >
      <div className="void hidden" />
      <div className="cam absolute inset-0">
        {/* ---------------- S1 · 0–3 · everyone says ---------------- */}
        <Scene id="s1">
          {full && <NightBg />}
          <div className={ostTop}>
            <Ost className={cn("s1-ost leading-[1.04]", full ? "text-[84px]" : "text-[80px]")}>
              <Words text={BEATS[0].ost} hl={["after", "hours"]} />
            </Ost>
          </div>
          <Stage full={full}>
            {[
              ["No replies after 7pm. Period.", "2.4k"],
              ["Turn on Do Not Disturb.", "1.9k"],
              ["Clients can wait till morning.", "3.1k"],
            ].map(([t, likes], i) => (
              <Card key={i} className="s1-tip pop absolute w-[640px] px-[34px] py-[26px]" style={{ left: [20, 180, 60][i], top: i * 165 }}>
                <div className="flex items-center gap-[14px]">
                  <Avatar name={["K", "S", "J"][i]} size={46} tone={["oklch(0.9 0.05 60)", "oklch(0.88 0.04 145)", "oklch(0.9 0.04 30)"][i]} />
                  <Eyebrow color={B.inkLight}>STYLIST TIP</Eyebrow>
                  <div className="ml-auto text-[24px] font-semibold" style={{ color: B.inkSoft }}>
                    ♥ {likes}
                  </div>
                </div>
                <div className="mt-[10px] text-[36px] font-semibold leading-[1.2]">{t}</div>
              </Card>
            ))}
            <div className="s1-dnd pop absolute left-[230px] top-[530px] flex items-center gap-[18px] rounded-full px-[30px] py-[18px] font-ui text-[30px] font-semibold text-white shadow-[0_20px_40px_rgba(15,14,12,.3)]" style={{ backgroundColor: B.ink }}>
              <Moon size={34} fill={B.warm} color={B.warm} /> Do Not Disturb
              <div className="track relative h-[44px] w-[96px] rounded-full">
                <div className="knob absolute left-[4px] top-[4px] h-[36px] w-[36px] rounded-full bg-white" />
              </div>
            </div>
          </Stage>
        </Scene>

        {/* ---------------- S2 · 3–12 · silence has a cost ---------------- */}
        <Scene id="s2" className="s2">
          {full && (
            <>
              <NightBg />
              <DayBg className="day" />
            </>
          )}
          <div className={ostTop}>
            <Ost className="s2-ost">
              <Words text={BEATS[1].ost} hl={["cost"]} />
            </Ost>
          </div>
          <Stage full={full}>
            <InBubble
              className="s2-text pop absolute left-[10px] top-0"
              stamp="9:02 PM · Delivered"
              stampClass={dark ? "text-white/70" : "bg-[rgba(15,14,12,.6)] text-white/85"}
            >
              {CLIENT_TEXT}
            </InBubble>
            <Card className="s2-clock pop absolute left-[150px] top-[170px] flex w-[560px] items-center gap-[34px] px-[36px] py-[30px]">
              <div className="relative grid h-[200px] w-[200px] shrink-0 place-items-center rounded-full border-[8px]" style={{ borderColor: B.ink, backgroundColor: B.warm }}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="absolute left-1/2 top-[8px] h-[14px] w-[4px] -ml-[2px] origin-[50%_84px] rounded-full" style={{ rotate: `${i * 30}deg`, backgroundColor: B.inkLight }} />
                ))}
                <div className="hr absolute bottom-1/2 left-1/2 -ml-[5px] h-[52px] w-[10px] origin-bottom rounded-full" style={{ backgroundColor: B.ink }} />
                <div className="min absolute bottom-1/2 left-1/2 -ml-[3px] h-[76px] w-[6px] origin-bottom rounded-full" style={{ backgroundColor: B.copper }} />
                <div className="h-[18px] w-[18px] rounded-full" style={{ backgroundColor: B.ink }} />
              </div>
              <div className="relative h-[160px] flex-1">
                <div className="t-a absolute inset-0">
                  <div className="flex items-center gap-[10px]">
                    <Moon className="moon" size={30} color={B.copperDeep} fill={B.copperDeep} />
                    <Eyebrow>SENT</Eyebrow>
                  </div>
                  <div className="mt-[4px] text-[78px] font-bold leading-none tracking-[-0.03em]">9:02</div>
                  <div className="text-[30px] font-semibold" style={{ color: B.inkSoft }}>
                    PM
                  </div>
                </div>
                <div className="t-b absolute inset-0 opacity-0">
                  <div className="flex items-center gap-[10px]">
                    <Sun className="sun" size={30} color={B.copperDeep} />
                    <Eyebrow>STILL NOTHING</Eyebrow>
                  </div>
                  <div className="mt-[4px] text-[78px] font-bold leading-none tracking-[-0.03em]">12:00</div>
                  <div className="text-[30px] font-semibold" style={{ color: B.inkSoft }}>
                    noon
                  </div>
                </div>
              </div>
            </Card>
            <div className={cn("s2-noreply pop absolute left-[500px] top-[100px] whitespace-nowrap rounded-full px-[24px] py-[10px] text-[26px] font-bold tracking-[0.08em] text-white", mono)} style={{ backgroundColor: B.copperDeep }}>
              15 HRS · NO REPLY
            </div>
            <div className="s2-think pop absolute left-[240px] top-[460px] flex items-end gap-[12px]">
              <div className="flex flex-col items-end gap-[8px] pb-[6px]">
                <span className="tdot block h-[16px] w-[16px] rounded-full bg-white/90" />
                <span className="tdot -mr-[18px] block h-[24px] w-[24px] rounded-full bg-white/90" />
              </div>
              <div className="rounded-[50px] bg-white px-[34px] py-[20px] text-[36px] font-semibold italic shadow-[0_20px_40px_rgba(15,14,12,.25)]" style={{ color: B.ink }}>
                did she forget about me? 🥲
              </div>
            </div>
          </Stage>
        </Scene>

        {/* ---------------- S3 · 12–22 · on call or silent ---------------- */}
        <Scene id="s3">
          {full && <NightBg />}
          <div className={ostTop}>
            <Ost className="s3-ost">
              <Words text={BEATS[2].ost} hl={["call", "silent?"]} />
            </Ost>
          </div>
          <Stage full={full}>
            {/* On call */}
            <div className="s3-oncall pop absolute left-0 top-0 h-[590px] w-[400px]">
              <div className="body h-full w-full">
                <Card className="h-full w-full overflow-hidden p-[26px]">
                  <div className="flex items-center justify-between">
                    <Eyebrow>ON CALL</Eyebrow>
                    <Bell className="bell" size={34} color={B.copperDeep} />
                  </div>
                  <div className="ph relative mt-[18px] h-[460px] overflow-hidden rounded-[34px] p-[18px]" style={{ background: "linear-gradient(170deg, oklch(0.45 0.1 35), oklch(0.2 0.05 20))" }}>
                    <div className="text-center text-[78px] font-extralight leading-none tracking-[-0.03em] text-white">11:48</div>
                    <div className="mb-[14px] text-center text-[22px] text-white/75">PM · every night</div>
                    <div className="flex flex-col gap-[10px]">
                      {["can u do tmrw am??", "what's your price for a gloss", "are u up? quick q"].map((t, i) => (
                        <div key={i} className="n rounded-[20px] bg-white/85 px-[16px] py-[12px] text-[22px] leading-[1.25] text-black">
                          <b>New message</b>
                          <div className="truncate">{t}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
              <XStamp />
            </div>
            {/* Silent */}
            <div className="s3-silent pop absolute right-0 top-0 h-[590px] w-[400px]">
              <div className="body h-full w-full">
                <Card className="h-full w-full overflow-hidden p-[26px]">
                  <div className="flex items-center justify-between">
                    <Eyebrow>SILENT</Eyebrow>
                    <Moon size={32} color={B.copperDeep} fill={B.copperDeep} />
                  </div>
                  <div className="relative mt-[18px] grid h-[460px] place-items-center rounded-[34px]" style={{ backgroundColor: "#1a1411" }}>
                    <div className="relative">
                      <div className="grid h-[150px] w-[150px] place-items-center rounded-[36px] bg-[#2c221d]">
                        <div className={cn("flex items-baseline text-[64px] leading-none text-white/80", serif)}>💬</div>
                      </div>
                      <div className="unread absolute -right-[34px] -top-[30px] grid h-[86px] min-w-[86px] place-items-center rounded-full px-[14px] text-[40px] font-bold text-white" style={{ backgroundColor: B.copper }}>
                        <span className="count-a col-start-1 row-start-1">3</span>
                        <span className="count-b col-start-1 row-start-1 opacity-0">9</span>
                        <span className="count-c col-start-1 row-start-1 opacity-0">14</span>
                      </div>
                    </div>
                    <div className="ghost absolute bottom-[34px] left-[22px] right-[22px] rounded-[26px] rounded-bl-[8px] bg-white/12 px-[20px] py-[12px] text-[26px] text-white/75">
                      hellooo?? 😕
                      <div className="text-[18px] text-white/45">unread · 11h</div>
                    </div>
                  </div>
                </Card>
              </div>
              <XStamp />
            </div>
          </Stage>
        </Scene>

        {/* ---------------- S4 · 22–30 · the third option ---------------- */}
        <Scene id="s4" className="s4">
          {full && <DayBg />}
          <div className={ostTop}>
            <Ost className="s4-ost">
              <Words text={BEATS[3].ost} hl={["third"]} />
            </Ost>
          </div>
          <Stage full={full}>
            <Card className="s4-thread absolute left-0 top-0 w-[840px] p-[34px]">
              <div className="flex items-center gap-[18px] border-b pb-[22px]" style={{ borderColor: B.rule }}>
                <AppIcon size={64} />
                <div className="flex-1">
                  <Eyebrow>YOUR WORK NUMBER</Eyebrow>
                  <div className="mt-[2px] flex items-center gap-[10px] text-[24px]" style={{ color: B.inkSoft }}>
                    <span className="h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
                    autopilot ON · in your tone
                  </div>
                </div>
                <Avatar name={CLIENT_NAME} size={60} />
              </div>
              <div className="mt-[26px] flex flex-col gap-[16px]">
                <InBubble className="s4-in" stamp={`${CLIENT_NAME} · 9:02 PM`} stampClass="text-[rgba(15,14,12,.45)]">
                  {CLIENT_TEXT}
                </InBubble>
                <div className="relative">
                  <Typing className="absolute right-0 top-0" />
                  <AiBubble className="s4-reply" stamp={AI_STAMP}>
                    {AI_REPLY}
                  </AiBubble>
                </div>
              </div>
            </Card>
            <Card className="s4-triage absolute left-0 top-0 w-[840px] px-[34px] py-[28px]">
              <div className="flex items-center justify-between">
                <Eyebrow>AFTER HOURS · 4 TEXTS</Eyebrow>
                <AppIcon size={52} />
              </div>
              <div className="mt-[14px] flex flex-col gap-[10px]">
                {TRIAGE.map((r, i) => {
                  const needs = r.status === "needs";
                  return (
                    <div
                      key={i}
                      className={cn("row relative flex items-center gap-[18px] rounded-[28px] px-[20px] py-[11px]", needs ? "needs" : "done")}
                      style={{ backgroundColor: needs ? B.copperTint : "#f7f5f0" }}
                    >
                      {needs && <div className="needs-ring absolute -inset-[4px] rounded-[32px] border-[4px]" style={{ borderColor: B.copper }} />}
                      <Avatar name={r.who} size={60} tone={needs ? B.copperSoft : "oklch(0.92 0.03 60)"} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[26px] font-bold">{r.who}</div>
                        <div className="truncate text-[28px]" style={{ color: B.inkSoft }}>
                          {r.text}
                        </div>
                        {needs && (
                          <div className={cn("text-[19px] font-bold tracking-[0.04em]", mono)} style={{ color: B.copperDeep }}>
                            {TRIAGE_RULE}
                          </div>
                        )}
                      </div>
                      {needs ? (
                        <div className={cn("chip rounded-full border-[3px] px-[18px] py-[8px] text-[22px] font-bold tracking-[0.08em]", mono)} style={{ borderColor: B.copper, color: B.copperDeep, backgroundColor: "#fff" }}>
                          NEEDS YOU
                        </div>
                      ) : (
                        <div className="chip flex items-center gap-[8px] rounded-full px-[18px] py-[8px] text-[24px] font-bold text-white" style={{ backgroundColor: B.forest }}>
                          <Check size={24} strokeWidth={3} /> {r.status}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </Stage>
        </Scene>

        {/* ---------------- S5 · 30–35 · link in bio ---------------- */}
        <Scene id="s5" className={full ? "bg-[radial-gradient(circle_at_50%_40%,#fbfaf7_0%,#f5f0e6_70%,#ece3d2_100%)]" : undefined}>
          <div className={ostTop}>
            <Ost className="s5-ost flex items-center gap-[18px]">
              <span>
                <Words text={BEATS[4].ost} hl={["bio"]} />
              </span>
              <ArrowDown size={60} strokeWidth={3} />
            </Ost>
          </div>
          {full ? (
            <div className="absolute inset-x-0 top-[640px] flex flex-col items-center text-center" style={{ color: B.ink }}>
              <div className="s5-icon pop">
                <AppIcon size={200} />
              </div>
              <div className="s5-mark mt-[70px]">
                <Wordmark size={140} />
              </div>
              <div className="s5-line mt-[44px] h-[6px] w-[300px] origin-left rounded-full" style={{ backgroundColor: B.copper }} />
              <Eyebrow className="s5-sub mt-[40px] text-[30px]" color={B.inkSoft}>
                A WORK NUMBER THAT ANSWERS FOR YOU
              </Eyebrow>
            </div>
          ) : (
            <Stage full={false}>
              <Card className="absolute left-[60px] top-[60px] flex w-[720px] flex-col items-center px-[40px] py-[44px]" style={{ backgroundColor: B.bg }}>
                <div className="s5-icon pop">
                  <AppIcon size={120} />
                </div>
                <div className="s5-mark mt-[34px]">
                  <Wordmark size={96} />
                </div>
                <div className="s5-line mt-[26px] h-[5px] w-[220px] origin-left rounded-full" style={{ backgroundColor: B.copper }} />
              </Card>
            </Stage>
          )}
        </Scene>
      </div>

      {/* ---------------- captions (spoken words) ---------------- */}
      <div className="pointer-events-none absolute inset-x-0 top-[1470px] flex justify-center px-[70px]">
        {CAPTION_CHUNKS.map((c, i) =>
          c.beat === 0 ? null : (
            <div
              key={i}
              className={cn(`cap cap-${i} absolute max-w-[940px] text-balance rounded-[26px] px-[30px] py-[14px] text-center font-ui text-[54px] font-extrabold leading-[1.15] tracking-[-0.01em] text-white`)}
              style={{ backgroundColor: "rgba(15,14,12,0.62)" }}
            >
              {c.words.map((w, j) => (
                <span key={j} className="cw mr-[0.24em] inline-block last:mr-0">
                  {w.text}
                </span>
              ))}
            </div>
          ),
        )}
      </div>
    </div>
  );
}
