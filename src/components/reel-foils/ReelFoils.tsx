"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, Check, ChevronLeft, Lock, Timer } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import { AiBubble, AppIcon, InBubble, Ost, Scene, Typing, Wordmark, Words } from "@/components/reel-1047/Reel1047";
import {
  AI_LINK_REPLY,
  AI_REPLY,
  BOOKING,
  BRAND as B,
  CLIENT_NAME,
  CLIENT_PICK,
  CLIENT_TEXT,
  CUTS,
  FLAGGED,
  INBOX,
  LINES,
  MEASURED_REPLY_TIME,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  REPLY_TIME_PLACEHOLDER,
  SHOW_AUTOPILOT_LABEL,
  STYLIST_NAME,
} from "./script";

/*
 * Script 3 – "Answered while my hands were in foils" (30s, 9:16).
 * Two modes, one timeline:
 *  - "full":    illustrated foils + gloved hands, phone UIs, salon backdrop, all graphics.
 *  - "overlay": graphics only on a transparent background, to lay over the real footage of
 *               gloved hands and the screen recording. Phone frames and art are dropped.
 * No preserve-3d anywhere (headless Chromium hangs on filter + preserve-3d).
 */
export type ReelMode = "full" | "overlay";

const serif = "font-serif";
const mono = "font-brandmono";
const SMS_GREEN = "#5ec264";
const SMS_GRAY = "#e9e9eb";
const LINK_BLUE = "#1f7cd4";

/* ------------------------------------------------------------------ */
/* Art (full mode)                                                     */
/* ------------------------------------------------------------------ */

const FOIL_GRAD = (
  <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#f4f6f8" />
    <stop offset="0.28" stopColor="#bfc5cc" />
    <stop offset="0.5" stopColor="#fbfcfd" />
    <stop offset="0.72" stopColor="#a7aeb6" />
    <stop offset="1" stopColor="#e6e9ec" />
  </linearGradient>
);

/** A folded foil packet with a strip of lightener peeking out at the top. */
function Foil({ x, y, r, w = 230, h = 380 }: { x: number; y: number; r: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-w / 2 + 18} y={-30} width={w - 36} height={60} rx={20} fill="#efe9dc" />
      <rect x={-w / 2} y={0} width={w} height={h} rx={10} fill="url(#foil)" stroke="#9aa1a9" strokeWidth={2} />
      <path d={`M ${-w / 2} ${h * 0.5} L ${w / 2} ${h * 0.5}`} stroke="#8e959d" strokeWidth={3} opacity={0.6} />
      <path d={`M ${-w / 2 + 20} ${h * 0.18} L ${w / 2 - 30} ${h * 0.26} M ${-w / 2 + 40} ${h * 0.72} L ${w / 2 - 20} ${h * 0.66}`} stroke="#fff" strokeWidth={5} opacity={0.7} />
      <path d={`M ${-w / 2 + 10} ${h * 0.86} L ${w / 2 - 50} ${h * 0.92}`} stroke="#7d848c" strokeWidth={2} opacity={0.5} />
    </g>
  );
}

/** A black nitrile glove, drawn pointing up; position and rotate it with the wrapper. */
function Glove({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 400 560" className="h-full w-full overflow-visible" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <defs>
        <linearGradient id="glove" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0d10" />
          <stop offset="0.45" stopColor="#2b2b33" />
          <stop offset="0.6" stopColor="#3a3a44" />
          <stop offset="1" stopColor="#0d0d10" />
        </linearGradient>
      </defs>
      {/* fingers */}
      {[
        [92, 50, 72, 250, -5],
        [158, 10, 74, 270, -1],
        [224, 20, 72, 260, 2],
        [286, 70, 66, 220, 6],
      ].map(([x, y, w, h, r], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx={w / 2} fill="url(#glove)" transform={`rotate(${r} ${x + w / 2} ${y + h})`} />
      ))}
      {/* palm + cuff */}
      <path d="M 60 220 Q 50 380 110 470 L 300 470 Q 380 380 370 230 Z" fill="url(#glove)" />
      <rect x={100} y={450} width={210} height={110} rx={20} fill="#16161a" />
      {/* thumb */}
      <rect x={-10} y={250} width={78} height={210} rx={39} fill="url(#glove)" transform="rotate(-38 30 440)" />
      {/* sheen */}
      <path d="M 180 40 Q 175 160 190 250" stroke="rgba(255,255,255,.28)" strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M 260 60 Q 258 160 262 240" stroke="rgba(255,255,255,.18)" strokeWidth={8} strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Tint brush: black handle, bristles loaded with lightener. */
function Brush() {
  return (
    <svg viewBox="0 0 120 700" className="h-full w-full overflow-visible">
      <rect x={52} y={160} width={16} height={540} rx={8} fill="#1a1a1e" />
      <rect x={30} y={110} width={60} height={70} rx={10} fill="#2b2b31" />
      <path d="M 26 116 L 36 10 L 84 10 L 94 116 Z" fill="#3b3b42" />
      <path d="M 30 70 L 36 0 L 84 0 L 90 70 Z" fill="#f3efe6" />
      <path d="M 38 40 L 82 40" stroke="#d9d0bd" strokeWidth={4} />
    </svg>
  );
}

/** Close-up of a head in foils mid-balayage, with gloved hands painting a section. */
function FoilsArt() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(180deg, ${B.warm} 0%, oklch(0.86 0.04 55) 100%)` }}>
      <svg viewBox="0 0 1080 1920" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          {FOIL_GRAD}
          <radialGradient id="hair" cx="0.45" cy="0.35" r="0.75">
            <stop offset="0" stopColor="#5a3a26" />
            <stop offset="0.6" stopColor="#3b2417" />
            <stop offset="1" stopColor="#24150d" />
          </radialGradient>
        </defs>
        {/* head of hair */}
        <ellipse cx={500} cy={720} rx={760} ry={900} fill="url(#hair)" />
        {Array.from({ length: 34 }).map((_, i) => {
          const x = -160 + i * 38;
          return <path key={i} d={`M ${x} -40 C ${x + 60} 400, ${x - 40} 900, ${x + 30} 1500`} stroke={i % 3 ? "#6b452c" : "#8a5c3b"} strokeWidth={i % 2 ? 5 : 8} fill="none" opacity={0.55} />;
        })}
        {/* foils already placed */}
        <Foil x={180} y={180} r={-18} />
        <Foil x={470} y={110} r={-4} />
        <Foil x={760} y={160} r={12} />
        <Foil x={120} y={620} r={-28} />
        <Foil x={900} y={560} r={22} />
        {/* the open foil being painted */}
        <g transform="translate(430 760) rotate(-6)">
          <rect x={0} y={0} width={320} height={640} rx={12} fill="url(#foil)" stroke="#9aa1a9" strokeWidth={2} />
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M ${60 + i * 24} -120 C ${70 + i * 22} 200, ${50 + i * 26} 420, ${70 + i * 23} 600`} stroke="#5b3a25" strokeWidth={9} fill="none" />
          ))}
          <path className="paste" d="M 50 30 C 120 10, 220 20, 280 40 L 270 420 C 200 440, 120 430, 60 410 Z" fill="#f2ede2" opacity={0.92} />
        </g>
      </svg>
      {/* left hand holding the foil, right hand with the brush */}
      <div className="absolute left-[150px] top-[1330px] h-[560px] w-[400px] rotate-[18deg]">
        <Glove />
      </div>
      <div className="brush-hand absolute left-[560px] top-[1080px] h-[820px] w-[420px] origin-bottom">
        <div className="absolute left-[60px] top-0 h-[520px] w-[90px] rotate-[-24deg]">
          <Brush />
        </div>
        <div className="absolute bottom-0 left-[40px] h-[520px] w-[370px] rotate-[-14deg]">
          <Glove flip />
        </div>
      </div>
    </div>
  );
}

/** Blurry warm salon behind the phone shots, made of radial gradients (no CSS filters). */
function SalonBokeh({ tint = 32 }: { tint?: number }) {
  const dots = [
    [120, 260, 260, 0.35],
    [860, 180, 340, 0.3],
    [980, 900, 280, 0.25],
    [60, 1180, 380, 0.28],
    [700, 1700, 320, 0.3],
    [300, 1800, 240, 0.22],
  ];
  return (
    <div className="absolute inset-0" style={{ background: `linear-gradient(170deg, oklch(0.93 0.03 60) 0%, oklch(0.84 0.05 ${tint + 20}) 55%, oklch(0.62 0.08 ${tint}) 100%)` }}>
      {dots.map(([x, y, s, o], i) => (
        <div
          key={i}
          className="bokeh absolute rounded-full"
          style={{ left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: o, background: "radial-gradient(circle, rgba(255,248,235,1) 0%, rgba(255,240,220,.5) 45%, transparent 70%)" }}
        />
      ))}
    </div>
  );
}

/** A phone body without 3D, sized by className. */
function PhoneFrame({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("absolute rounded-[96px] p-[16px] shadow-[0_60px_140px_rgba(40,20,10,.45)] ring-[3px] ring-[#2c2622]", className)} style={{ backgroundColor: B.ink, ...style }}>
      <div className="relative h-full w-full overflow-hidden rounded-[82px] bg-white">
        {children}
        <div className="absolute left-1/2 top-[22px] z-20 h-[46px] w-[170px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}

function StatusBar({ time = "1:12", dark }: { time?: string; dark?: boolean }) {
  return (
    <div className="absolute inset-x-0 top-0 z-10 flex h-[90px] items-end justify-between px-[56px] pb-[10px] font-ui text-[28px] font-semibold" style={{ color: dark ? "#fff" : B.ink }}>
      <span>{time}</span>
      <span className="flex items-center gap-[8px]">
        <span className="h-[18px] w-[30px] rounded-[5px] border-2" style={{ borderColor: dark ? "#fff" : B.ink }} />
      </span>
    </div>
  );
}

function Initial({ ch, size = 64, bg = "oklch(0.92 0.05 60)", fg = B.ink }: { ch: string; size?: number; bg?: string; fg?: string }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-ui font-bold" style={{ width: size, height: size, fontSize: size * 0.42, background: bg, color: fg }}>
      {ch}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UI pieces                                                           */
/* ------------------------------------------------------------------ */

/** The reply timer. While MEASURED_REPLY_TIME is null it shows a marked placeholder, never a number. */
function ReplyTimer() {
  const measured = MEASURED_REPLY_TIME;
  return (
    <div className="timer flex items-center gap-[24px] rounded-full py-[16px] pl-[20px] pr-[34px] font-ui text-white shadow-[0_20px_40px_rgba(15,14,12,.25)]" style={{ backgroundColor: "rgba(15,14,12,0.86)" }}>
      <div className="relative grid h-[84px] w-[84px] place-items-center">
        <svg viewBox="0 0 84 84" className="spin absolute inset-0 h-full w-full">
          <circle cx={42} cy={42} r={36} stroke="rgba(255,255,255,.15)" strokeWidth={7} fill="none" />
          <circle cx={42} cy={42} r={36} stroke={B.copperLight} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="60 400" />
        </svg>
        <Timer size={40} strokeWidth={2.5} />
      </div>
      <div className="flex flex-col">
        <span className={cn(mono, "text-[22px] font-bold tracking-[0.12em] text-white/70")}>REPLY TIME</span>
        <span className="timer-val relative mt-[4px] inline-block">
          {measured ? (
            <span className="text-[60px] font-bold leading-none tracking-[-0.02em]">{measured}</span>
          ) : (
            <span className={cn(mono, "inline-block rounded-[12px] border-[3px] border-dashed px-[16px] py-[4px] text-[34px] font-bold leading-[1.2]")} style={{ borderColor: B.copperLight, color: B.copperLight }}>
              {REPLY_TIME_PLACEHOLDER}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

function AutopilotHeader({ dark }: { dark: boolean }) {
  return (
    <div className="flex items-center gap-[16px] font-ui">
      <Initial ch={CLIENT_NAME[0]} size={68} />
      <div className="min-w-0 flex-1">
        <div className="text-[34px] font-bold" style={{ color: dark ? "#fff" : B.ink }}>
          {CLIENT_NAME}
        </div>
        {SHOW_AUTOPILOT_LABEL && (
          <div className="flex items-center gap-[10px] text-[24px]" style={{ color: dark ? "rgba(255,255,255,.7)" : B.inkSoft }}>
            <span className="h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
            autopilot ON · in your tone
          </div>
        )}
      </div>
    </div>
  );
}

/** The SMS link preview card, as the designs draw it (client-side.jsx). */
function LinkCard({ className }: { className?: string }) {
  return (
    <div className={cn("w-[520px] overflow-hidden rounded-[30px] border-2 font-ui", className)} style={{ backgroundColor: "#fff", borderColor: B.ruleHard }}>
      <div className="flex flex-col gap-[6px] px-[28px] py-[22px]" style={{ background: "linear-gradient(135deg, oklch(0.97 0.025 35), oklch(0.94 0.05 35))" }}>
        <div className={cn(mono, "text-[18px] font-bold tracking-[0.08em]")} style={{ color: B.copper }}>
          SECURE PAYMENT · STRIPE
        </div>
        <div className={cn(serif, "mt-[4px] text-[52px] leading-none")} style={{ color: B.ink }}>
          {BOOKING.deposit}
          <span className="ml-[10px] font-ui text-[26px]" style={{ color: B.inkSoft }}>
            deposit
          </span>
        </div>
        <div className="text-[24px]" style={{ color: B.inkSoft }}>
          {BOOKING.service} · {BOOKING.whenShort}
        </div>
      </div>
      <div className="flex items-center justify-between px-[28px] py-[18px] text-[24px] font-medium" style={{ color: LINK_BLUE }}>
        <span>{BOOKING.url}</span>
        <span style={{ color: B.inkLight }}>›</span>
      </div>
    </div>
  );
}

function Tap({ className }: { className?: string }) {
  return <div className={cn("tap pointer-events-none absolute z-30 h-[110px] w-[110px] rounded-full border-[6px] border-white bg-white/40 shadow-[0_0_0_10px_rgba(15,14,12,.15)]", className)} />;
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function ReelFoils({ autoplay = true, mode = "full", onReady }: { autoplay?: boolean; mode?: ReelMode; onReady?: (h: ReelHandle) => void }) {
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
      tl.set(q(".ost, .w, .pop, .typing, .msg, .timer, .notif, .tap, .row, .row-flag, .row-in, .s2-sent, .screen-pay, .screen-ok"), { autoAlpha: 0 }, 0);

      /* ---------- helpers ---------- */
      const scene = (id: string, start: number, end: number) => {
        const el = q(`[data-scene="${id}"]`);
        if (start <= 0) tl.set(el, { autoAlpha: 1, scale: 1 }, 0);
        else tl.fromTo(el, { autoAlpha: 0, scale: 0.9, filter: "blur(16px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ...ni }, start - 0.12);
        tl.set(el, { filter: "none" }, Math.max(0, start + 0.34));
        if (end < REEL_DURATION)
          tl.fromTo(el, { filter: "blur(0px)" }, { autoAlpha: 0, scale: 1.12, filter: "blur(16px)", duration: 0.3, ease: "power2.in", ...ni }, end - 0.16);
      };
      const say = (s: string, t: number, per = 0.11) => {
        tl.fromTo(q(s), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, t);
        tl.fromTo(q(`${s} .w`), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.28, stagger: per, ...ni }, t + 0.06);
      };
      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      const msg = (s: string, t: number, origin = "0% 100%") =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: origin }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.8)", ...ni }, t);
      const buzz = (s: string, t: number) => {
        tl.fromTo(q(s), { x: -9, rotation: -0.8 }, { x: 9, rotation: 0.8, duration: 0.045, repeat: 9, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.45);
      };
      const typing = (s: string, t: number, d = 0.9) => {
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "back.out(2)", ...ni }, t);
        tl.fromTo(q(`${s} .dot`), { y: 0 }, { y: -10, duration: 0.18, yoyo: true, repeat: Math.max(1, Math.round(d / 0.18) - 1), stagger: 0.09, ease: "sine.inOut", ...ni }, t + 0.05);
        tl.to(q(s), { autoAlpha: 0, scale: 0.6, duration: 0.12 }, t + d);
        // collapse so the next bubble takes its place
        tl.set(q(s), { display: "none" }, t + d + 0.12);
      };
      const tap = (s: string, t: number) => {
        tl.fromTo(q(s), { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.25, ...ni }, t);
        tl.to(q(s), { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 }, t + 0.3);
        tl.to(q(s), { autoAlpha: 0, duration: 0.2 }, t + 0.6);
      };

      CUTS.forEach((start, i) => {
        const end = CUTS[i + 1] ?? REEL_DURATION;
        tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.05, duration: end - start, ease: "none", ...ni }, start);
      });
      // Brush strokes keep going all reel long: her hands never leave the foils.
      tl.fromTo(q(".brush-hand"), { rotation: -4, x: -10, y: 0 }, { rotation: 5, x: 24, y: 30, duration: 0.55, yoyo: true, repeat: Math.floor(REEL_DURATION / 0.55) - 1, ease: "sine.inOut", ...ni }, 0);
      tl.fromTo(q(".bokeh"), { y: 0 }, { y: -60, duration: REEL_DURATION, ease: "none", ...ni }, 0);

      /* ===== S1 0–3 · foils, phone on the stand buzzes ===== */
      scene("s1", 0, CUTS[1]);
      tl.fromTo(q(".s1-stand-glow"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ...ni }, 0.4);
      tl.fromTo(q(".s1 .screen-off"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, ...ni }, 0.4);
      tl.fromTo(q(".s1 .notif"), { autoAlpha: 0, y: -60, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.7)", ...ni }, 0.5);
      buzz(".s1 .stand-phone, .s1 .notif", 0.45);
      buzz(".s1 .stand-phone, .s1 .notif", 1.75);
      say(".s1-ost", 0.2, 0.15);

      /* ===== S2 3–11.9 · the live thread: client text, reply lands, link goes out ===== */
      scene("s2", CUTS[1], CUTS[2]);
      msg(".s2-in", 3.3);
      pop(".timer", 3.45);
      tl.fromTo(q(".timer .spin"), { rotation: 0 }, { rotation: 720, duration: 2.15, ease: "none", transformOrigin: "50% 50%", ...ni }, 3.45);
      tl.fromTo(q(".timer-val"), { autoAlpha: 0.25 }, { autoAlpha: 0.6, duration: 0.25, yoyo: true, repeat: 7, ease: "sine.inOut", ...ni }, 3.6);
      typing(".s2-typing1", 4.2, 1.3);
      msg(".s2-reply", 5.6, "100% 100%");
      buzz(".s2-phone", 5.6);
      // timer stops when the reply lands
      tl.to(q(".timer .spin"), { autoAlpha: 0, duration: 0.15 }, 5.6);
      tl.to(q(".timer-val"), { autoAlpha: 1, duration: 0.1 }, 5.62);
      tl.fromTo(q(".timer-val"), { scale: 1 }, { scale: 1.18, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "0% 50%", ...ni }, 5.62);
      tl.fromTo(q(".timer"), { boxShadow: "0 0 0 0px rgba(200,120,80,0)" }, { boxShadow: "0 0 0 18px rgba(200,120,80,0)", duration: 0.5, ...ni }, 5.62);
      msg(".s2-pick", 7.3);
      buzz(".s2-phone", 7.3);
      tl.to(q(".timer"), { autoAlpha: 0, y: -40, duration: 0.3, ease: "power2.in" }, 8.1);
      tl.to(q(".s2-msgs"), { y: -420, duration: 0.6, ease: "power2.inOut" }, 8.3);
      typing(".s2-typing2", 8.4, 1.0);
      msg(".s2-link-reply", 9.5, "100% 100%");
      msg(".s2-link", 9.85, "100% 100%");
      buzz(".s2-phone", 9.9);
      tl.to(q(".s2-msgs"), { y: -560, duration: 0.6, ease: "power2.inOut" }, 10.2);
      tl.fromTo(q(".s2-sent"), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.3, ...ni }, 10.5);
      tl.to(q(".s2-phone, .s2-ov"), { scale: 1.08, duration: 1.2, ease: "power2.inOut" }, 10.6);

      /* ===== S3 11.9–20 · she opens the link and books ===== */
      scene("s3", CUTS[2], CUTS[3]);
      say(".s3-ost", 12.15, 0.13);
      pop(".s3-inset", 12.6);
      msg(".s3-sms-link", 12.2);
      tap(".s3-tap1", 13.0);
      tl.fromTo(q(".s3-sms-link"), { scale: 1 }, { scale: 0.96, duration: 0.1, yoyo: true, repeat: 1, ...ni }, 13.3);
      tl.fromTo(q(".screen-pay"), { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.55, ease: "power3.out", ...ni }, 13.55);
      tl.fromTo(q(".screen-pay .row-in"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.1, ...ni }, 13.9);
      tap(".s3-tap2", 15.5);
      tl.fromTo(q(".pay-btn"), { backgroundColor: "#000000" }, { backgroundColor: "#326234", duration: 0.2, ...ni }, 15.85);
      tl.fromTo(q(".pay-btn .lbl-a"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 15.85);
      tl.fromTo(q(".pay-btn .lbl-b"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25, ...ni }, 15.9);
      tl.fromTo(q(".screen-ok"), { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.45, ...ni }, 16.5);
      tl.fromTo(q(".ok-check"), { scale: 0, rotation: -45 }, { scale: 1, rotation: 0, duration: 0.55, ease: "back.out(2.4)", ...ni }, 16.7);
      tl.fromTo(q(".screen-ok .row-in"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.12, ...ni }, 16.95);
      tl.fromTo(q(".ok-burst span"), { scale: 0, autoAlpha: 1 }, { scale: 1, autoAlpha: 0, duration: 0.7, stagger: 0.03, ease: "power2.out", ...ni }, 16.75);

      /* ===== S4 20–26.5 · inbox: three handled, one waiting ===== */
      scene("s4", CUTS[3], CUTS[4]);
      tl.fromTo(q(".row"), { autoAlpha: 0, x: 120 }, { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.32, ease: "power3.out", ...ni }, 20.35);
      tl.fromTo(q(".row .tick"), { scale: 0 }, { scale: 1, duration: 0.35, stagger: 0.32, ease: "back.out(3)", ...ni }, 20.6);
      tl.fromTo(q(".row-flag"), { autoAlpha: 0, x: 120 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: "power3.out", ...ni }, 21.5);
      say(".s4-ost", 22.3, 0.16);
      tl.fromTo(q(".row-flag .badge"), { scale: 1 }, { scale: 1.14, duration: 0.2, yoyo: true, repeat: 5, ease: "sine.inOut", ...ni }, 23.4);
      tl.fromTo(q(".row-flag"), { boxShadow: "0 0 0 0px rgba(181,90,50,.0)" }, { boxShadow: "0 0 0 10px rgba(181,90,50,.25)", duration: 0.4, yoyo: true, repeat: 3, ...ni }, 23.4);

      /* ===== S5 26.5–30 · end card ===== */
      scene("s5", CUTS[4], REEL_DURATION + 0.01);
      pop(".s5-icon", 26.7);
      pop(".s5-mark", 27.0);
      pop(".s5-cta", 27.4);
      tl.fromTo(q(".s5-cta svg"), { y: -6 }, { y: 8, duration: 0.3, yoyo: true, repeat: 4, ease: "sine.inOut", ...ni }, 27.8);

      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root, dependencies: [mode] },
  );

  /* ---------- the stylist's live thread (S2) ---------- */
  const thread = (dark: boolean) => (
    <div className="s2-msgs flex flex-col gap-[24px]">
      <InBubble className="msg s2-in" stamp="Thu 1:12 PM" dark={dark}>
        {CLIENT_TEXT}
      </InBubble>
      <Typing className="s2-typing1" />
      <AiBubble className="msg s2-reply" stamp="1:12 PM · sent" dark={dark}>
        {AI_REPLY}
      </AiBubble>
      <InBubble className="msg s2-pick" dark={dark}>
        {CLIENT_PICK}
      </InBubble>
      <Typing className="s2-typing2" />
      <AiBubble className="msg s2-link-reply" dark={dark}>
        {AI_LINK_REPLY}
      </AiBubble>
      <div className="msg s2-link flex flex-col items-end gap-[8px]">
        <LinkCard />
        <div className="s2-sent flex items-center gap-2 px-3 font-ui text-[22px] font-semibold" style={{ color: dark ? "rgba(255,255,255,.7)" : B.inkSoft }}>
          <Check size={22} strokeWidth={3} /> 1:13 PM · sent
        </div>
      </div>
    </div>
  );

  /* ---------- the client's phone (S3) ---------- */
  const clientSms = (
    <div className="absolute inset-0 z-0" style={{ backgroundColor: B.bg }}>
      <StatusBar time="1:13" />
      <div className="absolute inset-x-0 top-[90px] flex flex-col items-center gap-[6px] border-b pb-[16px] font-ui" style={{ borderColor: B.ruleHard }}>
        <div className="absolute left-[30px] top-[10px]" style={{ color: LINK_BLUE }}>
          <ChevronLeft size={44} />
        </div>
        <Initial ch={STYLIST_NAME[0]} size={80} bg="linear-gradient(135deg, oklch(0.7 0.1 35), oklch(0.5 0.13 30))" fg="#fff" />
        <div className={cn(serif, "text-[30px]")} style={{ color: B.ink }}>
          {STYLIST_NAME} · Studio
        </div>
        <div className="text-[20px]" style={{ color: B.inkLight }}>
          Text Message
        </div>
      </div>
      <div className="absolute inset-x-[24px] top-[330px] flex flex-col gap-[14px] font-ui text-[30px] leading-[1.32]">
        <div className="flex justify-end">
          <div className="max-w-[80%] rounded-[30px] px-[24px] py-[14px] text-white" style={{ backgroundColor: SMS_GREEN }}>
            {CLIENT_TEXT}
          </div>
        </div>
        <div className="flex">
          <div className="max-w-[82%] rounded-[30px] px-[24px] py-[14px]" style={{ backgroundColor: SMS_GRAY, color: B.ink }}>
            {AI_REPLY}
          </div>
        </div>
        <div className="flex justify-end">
          <div className="rounded-[30px] px-[24px] py-[14px] text-white" style={{ backgroundColor: SMS_GREEN }}>
            {CLIENT_PICK}
          </div>
        </div>
        <div className="flex">
          <div className="max-w-[82%] rounded-[30px] px-[24px] py-[14px]" style={{ backgroundColor: SMS_GRAY, color: B.ink }}>
            {AI_LINK_REPLY}
          </div>
        </div>
        <div className="relative">
          <LinkCard className="msg s3-sms-link w-[500px]" />
          <Tap className="s3-tap1 left-[300px] top-[150px]" />
        </div>
      </div>
    </div>
  );

  const payPage = (
    <div className="screen-pay absolute inset-0 z-[1] flex flex-col font-ui" style={{ backgroundColor: "#f2f2f7" }}>
      <StatusBar time="1:13" />
      <div className="mx-[24px] mt-[96px] flex h-[66px] items-center justify-center gap-[10px] rounded-[20px] text-[26px] font-medium" style={{ backgroundColor: "#dedde2", color: B.ink }}>
        <Lock size={22} /> {BOOKING.host}
      </div>
      <div className="relative mt-[14px] flex flex-1 flex-col gap-[34px] rounded-t-[36px] bg-white px-[44px] pt-[44px]">
        <div className="row-in flex items-center justify-between">
          <span className="flex items-baseline gap-[6px]">
            <span className={cn(serif, "text-[46px] italic")}>c</span>
            <span className="text-[22px] font-bold uppercase tracking-[0.06em]">Hairside</span>
          </span>
          <span className={cn(mono, "text-[18px] tracking-[0.08em]")} style={{ color: B.inkLight }}>
            SECURE · STRIPE
          </span>
        </div>
        <div className="row-in">
          <div className="text-[24px] font-medium" style={{ color: B.inkSoft }}>
            Deposit for
          </div>
          <div className={cn(serif, "mt-[6px] text-[62px] leading-[1.05]")} style={{ color: B.ink }}>
            {BOOKING.service}
          </div>
          <div className="mt-[14px] text-[26px] leading-[1.45]" style={{ color: B.inkSoft }}>
            with <b style={{ color: B.ink }}>{STYLIST_NAME}</b>
            <br />
            {BOOKING.when}
          </div>
        </div>
        <div className="row-in flex items-center justify-between rounded-[28px] border-2 px-[32px] py-[28px]" style={{ backgroundColor: B.copperTint, borderColor: "oklch(0.85 0.04 35)" }}>
          <span className="text-[26px]" style={{ color: B.inkSoft }}>
            Deposit (today)
          </span>
          <span className={cn(serif, "text-[54px]")} style={{ color: B.ink }}>
            {BOOKING.deposit}.00
          </span>
        </div>
        <div className="row-in relative mt-auto mb-[90px]">
          <div className="pay-btn grid h-[112px] place-items-center rounded-[26px] text-[32px] font-semibold text-white" style={{ backgroundColor: "#000" }}>
            <span className="lbl-a col-start-1 row-start-1">Pay {BOOKING.deposit}.00 with Apple Pay</span>
            <span className="lbl-b col-start-1 row-start-1 flex items-center gap-3 opacity-0">
              <Check size={38} strokeWidth={3} /> Paid
            </span>
          </div>
          <Tap className="s3-tap2 left-[420px] top-[2px]" />
        </div>
      </div>
    </div>
  );

  const confirmPage = (
    <div className="screen-ok absolute inset-0 z-[2] flex flex-col gap-[40px] px-[50px] pt-[170px] font-ui" style={{ backgroundColor: B.bg, color: B.ink }}>
      <StatusBar time="1:14" />
      <div className="relative h-[130px] w-[130px]">
        <div className="ok-burst absolute inset-[-60px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${i * 36}deg)` }}>
              <span className="block h-[14px] w-[14px] rounded-full" style={{ backgroundColor: i % 2 ? B.copper : B.forest, marginTop: -120 }} />
            </div>
          ))}
        </div>
        <div className="ok-check grid h-full w-full place-items-center rounded-full" style={{ backgroundColor: "oklch(0.94 0.05 145)" }}>
          <Check size={68} strokeWidth={3.5} color={B.forest as string} />
        </div>
      </div>
      <div className="row-in">
        <div className={cn(mono, "text-[22px] font-bold tracking-[0.1em]")} style={{ color: B.forest }}>
          BOOKED · DEPOSIT RECEIVED
        </div>
        <div className={cn(serif, "mt-[12px] text-[84px] leading-[1.02] tracking-[-0.02em]")}>You&rsquo;re set, {CLIENT_NAME}.</div>
      </div>
      <div className="row-in flex flex-col gap-[18px] rounded-[30px] border-2 bg-white p-[36px]" style={{ borderColor: B.rule }}>
        <div className="text-[22px] font-semibold uppercase tracking-[0.04em]" style={{ color: B.inkLight }}>
          {BOOKING.when.split(" · ")[0]}
        </div>
        <div className={cn(serif, "text-[64px] leading-none")}>{BOOKING.when.split(" · ")[1]}</div>
        <div className="flex justify-between border-t-2 pt-[18px] text-[26px]" style={{ borderColor: B.rule }}>
          <span style={{ color: B.inkSoft }}>Service</span>
          <span className="font-semibold">{BOOKING.service}</span>
        </div>
      </div>
    </div>
  );

  /* ---------- inbox (S4) ---------- */
  const inbox = (
    <div className="flex flex-col gap-[18px] font-ui">
      <div className="row-flag flex gap-[20px] rounded-[30px] border-2 p-[26px]" style={{ backgroundColor: B.copperTint, borderColor: B.copper }}>
        <Initial ch={FLAGGED.name[0]} size={76} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[32px] font-bold" style={{ color: B.ink }}>
              {FLAGGED.name}
            </span>
            <span className="text-[22px]" style={{ color: B.inkLight }}>
              {FLAGGED.time}
            </span>
          </div>
          <div className="mt-[4px] text-[26px] leading-[1.3]" style={{ color: B.inkSoft }}>
            {FLAGGED.last}
          </div>
          <div className="mt-[12px] flex items-center gap-[14px]">
            <span className={cn("badge rounded-full px-[20px] py-[6px] text-[20px] font-bold tracking-[0.08em]", mono)} style={{ backgroundColor: "#fff", color: B.copperDeep, border: `2px solid ${B.copper}` }}>
              NEEDS YOU
            </span>
            <span className="text-[22px]" style={{ color: B.inkSoft }}>
              {FLAGGED.rule}
            </span>
          </div>
        </div>
      </div>
      {INBOX.map((r) => (
        <div key={r.name} className="row flex gap-[20px] rounded-[30px] border-2 bg-white p-[26px]" style={{ borderColor: B.rule }}>
          <Initial ch={r.name[0]} size={76} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between">
              <span className="text-[32px] font-bold" style={{ color: B.ink }}>
                {r.name}
              </span>
              <span className="text-[22px]" style={{ color: B.inkLight }}>
                {r.time}
              </span>
            </div>
            <div className="mt-[4px] truncate text-[26px]" style={{ color: B.inkSoft }}>
              {r.last}
            </div>
            <div className="mt-[12px] flex items-center gap-[10px]">
              <span className="tick grid h-[34px] w-[34px] place-items-center rounded-full text-white" style={{ backgroundColor: B.forest }}>
                <Check size={22} strokeWidth={3.5} />
              </span>
              <span className={cn("rounded-full border-2 border-dashed px-[18px] py-[4px] text-[20px] font-bold tracking-[0.06em]", mono)} style={{ borderColor: B.copper, color: B.copperDeep, backgroundColor: B.copperSoft }}>
                {r.tag.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={root}
      data-mode={mode}
      className={cn("relative overflow-hidden font-ui text-white", full ? "bg-[#1a120d]" : "bg-transparent")}
      style={{ width: REEL_WIDTH, height: REEL_HEIGHT }}
    >
      <div className="void hidden" />
      <div className="cam absolute inset-0">
        {/* ---------------- S1 · 0–3 foils + phone on a stand ---------------- */}
        <Scene id="s1" className="s1">
          {full && <FoilsArt />}
          {full ? (
            <div className="absolute left-[660px] top-[1010px] h-[760px] w-[380px] rotate-[6deg]">
              <div className="s1-stand-glow absolute inset-[-120px] rounded-full bg-[radial-gradient(circle,rgba(255,236,215,.55)_0%,transparent_65%)]" />
              {/* stand */}
              <div className="absolute left-[60px] top-[640px] h-[220px] w-[260px] rounded-[30px] bg-gradient-to-b from-[#3a302a] to-[#1c1713]" />
              <div className="stand-phone absolute inset-0 rounded-[60px] p-[10px] shadow-[0_40px_90px_rgba(0,0,0,.5)] ring-[3px] ring-[#2c2622]" style={{ backgroundColor: B.ink }}>
                <div className="relative h-full w-full overflow-hidden rounded-[50px]" style={{ background: "linear-gradient(160deg, oklch(0.5 0.1 35) 0%, oklch(0.3 0.08 20) 60%, oklch(0.15 0.05 15) 100%)" }}>
                  <div className="absolute inset-x-0 top-[70px] text-center text-[96px] font-extralight leading-none text-white">1:12</div>
                  <div className="notif absolute inset-x-[14px] top-[220px] flex gap-[12px] rounded-[28px] p-[16px]" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
                    <AppIcon size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[19px] font-bold text-black">{CLIENT_NAME} · new message</div>
                      <div className="mt-[2px] text-[19px] leading-[1.25] text-black/75">“{CLIENT_TEXT}”</div>
                    </div>
                  </div>
                  <div className="screen-off absolute inset-0 bg-black" />
                </div>
              </div>
            </div>
          ) : (
            <div className="notif absolute left-[110px] top-[1240px] flex w-[860px] gap-[20px] rounded-[44px] p-[26px] font-ui" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
              <AppIcon size={68} />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between text-[26px] text-black/60">
                  <b className="text-black">cHairside</b>
                  <span>now</span>
                </div>
                <div className="mt-[2px] text-[30px] font-semibold text-black">{CLIENT_NAME} · new message</div>
                <div className="mt-[4px] text-[30px] leading-[1.3] text-black/75">“{CLIENT_TEXT}”</div>
              </div>
            </div>
          )}
          <div className="absolute inset-x-0 top-[180px] flex justify-center px-[60px]">
            <Ost className="s1-ost">
              <Words text={LINES.open} hl={["Thursday", "mid-balayage"]} />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S2 · 3–11.9 live thread ---------------- */}
        <Scene id="s2">
          {full && <SalonBokeh />}
          {full ? (
            <PhoneFrame className="s2-phone left-[150px] top-[420px] h-[1560px] w-[780px]">
              <div className="absolute inset-0" style={{ backgroundColor: B.appBg }} />
              <StatusBar />
              <div className="absolute inset-x-0 top-[96px] z-10 flex items-center gap-[10px] border-b px-[24px] pb-[20px]" style={{ borderColor: B.rule, backgroundColor: B.appBg }}>
                <ChevronLeft size={42} style={{ color: B.ink }} />
                <AutopilotHeader dark={false} />
              </div>
              {SHOW_AUTOPILOT_LABEL && (
                <div className="absolute inset-x-0 top-[210px] z-10 flex items-center justify-between border-b-2 border-dashed px-[30px] py-[12px] font-ui text-[24px]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.ink }}>
                  <span>AI is replying like you</span>
                  <span className="font-bold" style={{ color: B.copperDeep }}>
                    PAUSE
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 top-[290px] overflow-hidden px-[26px] pt-[20px]">{thread(false)}</div>
            </PhoneFrame>
          ) : (
            <div className="s2-ov absolute left-[90px] top-[560px] h-[1180px] w-[900px] overflow-hidden rounded-[56px] p-[40px]" style={{ backgroundColor: "rgba(15,14,12,0.7)" }}>
              <div className="relative z-10 mb-[30px]">
                <AutopilotHeader dark />
              </div>
              <div className="h-[950px] overflow-hidden">{thread(true)}</div>
            </div>
          )}
          <div className="absolute inset-x-0 top-[190px] flex justify-center">
            <ReplyTimer />
          </div>
        </Scene>

        {/* ---------------- S3 · 11.9–20 she books ---------------- */}
        <Scene id="s3">
          {full && <SalonBokeh tint={40} />}
          {full ? (
            <PhoneFrame className="left-[150px] top-[440px] h-[1560px] w-[780px]">
              {clientSms}
              {payPage}
              {confirmPage}
            </PhoneFrame>
          ) : (
            <div className="absolute left-[150px] top-[460px] h-[1380px] w-[780px] overflow-hidden rounded-[60px] shadow-[0_40px_90px_rgba(0,0,0,.35)]">
              {clientSms}
              {payPage}
              {confirmPage}
            </div>
          )}
          {full && (
            <div className="s3-inset pop absolute left-[770px] top-[400px] h-[290px] w-[290px] overflow-hidden rounded-full border-[10px] border-white shadow-[0_30px_70px_rgba(40,20,10,.45)]">
              <div className="absolute left-[-140px] top-[-560px] h-[1920px] w-[1080px] origin-top-left scale-[0.45]">
                <FoilsArt />
              </div>
            </div>
          )}
          <div className="absolute inset-x-0 top-[150px] flex justify-center px-[60px]">
            <Ost className="s3-ost">
              <Words text={LINES.booking} hl={["booking", "haven’t", "touched"]} />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S4 · 20–26.5 inbox ---------------- */}
        <Scene id="s4">
          {full && <SalonBokeh tint={28} />}
          {full ? (
            <PhoneFrame className="left-[150px] top-[480px] h-[1560px] w-[780px]">
              <div className="absolute inset-0" style={{ backgroundColor: B.appBg }} />
              <StatusBar time="1:20" />
              <div className="absolute inset-x-[34px] top-[110px] font-ui" style={{ color: B.ink }}>
                <div className={cn(serif, "text-[76px] leading-none")}>Inbox</div>
                <div className="mt-[8px] text-[24px]" style={{ color: B.inkSoft }}>
                  Today
                </div>
              </div>
              <div className="absolute inset-x-[24px] top-[270px]">{inbox}</div>
            </PhoneFrame>
          ) : (
            <div className="absolute left-[110px] top-[560px] w-[860px]">{inbox}</div>
          )}
          <div className="absolute inset-x-0 top-[200px] flex justify-center px-[60px]">
            <Ost className="s4-ost !text-[66px] !max-w-[1000px]">
              <Words text={LINES.summary} hl={["3", "handled", "1", "waiting"]} />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S5 · 26.5–30 end card ---------------- */}
        <Scene id="s5" className={full ? "bg-[radial-gradient(circle_at_50%_38%,#fbfaf7_0%,#f5f0e6_70%,#ece3d2_100%)]" : undefined}>
          <div className="absolute inset-x-0 top-[640px] flex flex-col items-center px-[80px] text-center" style={{ color: B.ink }}>
            <div className={cn("flex flex-col items-center rounded-[60px] px-[70px] py-[60px]", !full && "bg-[#fbfaf7] shadow-[0_40px_90px_rgba(0,0,0,.3)]")}>
              <div className="s5-icon pop">
                <AppIcon size={180} />
              </div>
              <div className="s5-mark pop mt-[56px]">
                <Wordmark size={110} />
              </div>
              <div className="s5-cta pop mt-[64px] flex items-center gap-[16px] rounded-full px-[50px] py-[26px] text-[50px] font-bold text-white" style={{ backgroundColor: B.ink }}>
                {LINES.cta} <ArrowDown size={46} strokeWidth={3} />
              </div>
            </div>
          </div>
        </Scene>
      </div>
    </div>
  );
}
