"use client";

import { useRef, type ReactNode } from "react";
import { ArrowDown, Check, ChevronLeft, Moon, PenLine } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import {
  APPROVAL_ON_BY_DEFAULT,
  BRAND as B,
  CLIENT_NAME,
  CLIENT_TEXT,
  CUTS,
  OST,
  PRICING_DRAFT,
  PRICING_QUESTION,
  PRICING_RULE,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  REPLY_STAMP,
  SHOW_AUTOPILOT_LABEL,
  WORK_NUMBER_REPLY,
} from "./script";

/*
 * Two modes, one timeline:
 *  - "full":    illustrated scenes (night couch, ceiling, phone, salon morning) + all graphics.
 *  - "overlay": graphics only on a transparent background, to lay over real footage of the
 *               stylist. The phone art is dropped; the texts float as cards instead.
 * Brand: cHairsideAI (ink / warm paper / copper, Instrument Serif + Inter + JetBrains Mono).
 */
export type ReelMode = "full" | "overlay";

const serif = "font-serif";
const mono = "font-brandmono";

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

/** Words split into spans so the timeline can reveal them one at a time. */
export function Words({ text, hl = [], hlColor = B.copperLight, italic = [] }: { text: string; hl?: string[]; hlColor?: string; italic?: string[] }) {
  return (
    <>
      {text.split(" ").map((w, i) => {
        const bare = w.replace(/[.,!?]/g, "");
        return (
          <span
            key={i}
            className={cn("w mr-[0.26em] inline-block last:mr-0", italic.includes(bare) && "italic")}
            style={hl.includes(bare) ? { color: hlColor } : undefined}
          >
            {w}
          </span>
        );
      })}
    </>
  );
}

/** On-screen text: bold type on an ink pill, readable over any footage. */
export function Ost({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "ost max-w-[900px] text-balance rounded-[30px] px-[40px] py-[22px] text-center font-ui text-[62px] font-bold leading-[1.12] tracking-[-0.02em] text-white shadow-[0_20px_40px_rgba(15,14,12,.18)] backdrop-blur-md",
        className,
      )}
      style={{ backgroundColor: "rgba(15,14,12,0.72)" }}
    >
      {children}
    </div>
  );
}

export function Scene({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <div data-scene={id} className={cn("scene invisible absolute inset-0", className)}>
      {children}
    </div>
  );
}

/** The cHairsideAI app icon: copper gradient with italic c + roman H. */
export function AppIcon({ size = 64 }: { size?: number }) {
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
export function Wordmark({ size = 80 }: { size?: number }) {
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

function Avatar({ size = 64 }: { size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full font-ui font-bold"
      style={{ width: size, height: size, fontSize: size * 0.4, background: "oklch(0.92 0.05 60)", color: B.ink }}
    >
      {CLIENT_NAME[0]}
    </div>
  );
}

export function InBubble({ children, className, stamp, dark }: { children: ReactNode; className?: string; stamp?: string; dark?: boolean }) {
  return (
    <div className={cn("flex flex-col items-start gap-[8px]", className)}>
      <div
        className="rounded-[34px] rounded-bl-[10px] border px-[30px] py-[18px] font-ui text-[36px] font-medium leading-[1.3]"
        style={{ backgroundColor: "#f1ede2", borderColor: "rgba(26,22,18,0.08)", color: B.ink }}
      >
        {children}
      </div>
      {stamp && (
        <div className="px-3 font-ui text-[22px] font-medium" style={{ color: dark ? "rgba(255,255,255,.6)" : B.inkLight }}>
          {stamp}
        </div>
      )}
    </div>
  );
}

/** The app's AI-sent bubble: warm-soft fill, dashed copper border, "AI · SENT AS YOU". */
export function AiBubble({ children, className, stamp, dark }: { children: ReactNode; className?: string; stamp?: string; dark?: boolean }) {
  return (
    <div className={cn("flex flex-col items-end gap-[8px]", className)}>
      <div
        className="max-w-[88%] rounded-[34px] rounded-br-[10px] border-[3px] border-dashed px-[30px] py-[18px] font-ui text-[36px] font-medium leading-[1.3]"
        style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.ink }}
      >
        <div className={cn(mono, "mb-[6px] text-[20px] font-bold tracking-[0.06em]")} style={{ color: B.copperDeep }}>
          AI · SENT AS YOU
        </div>
        {children}
      </div>
      {stamp && (
        <div className="flex items-center gap-2 px-3 font-ui text-[22px] font-semibold" style={{ color: dark ? "rgba(255,255,255,.7)" : B.inkSoft }}>
          <Check size={22} strokeWidth={3} /> {stamp}
        </div>
      )}
    </div>
  );
}

export function Typing({ className }: { className?: string }) {
  return (
    <div className={cn("typing flex justify-end", className)}>
      <div className="flex gap-[10px] rounded-[34px] rounded-br-[10px] border-[3px] border-dashed px-[30px] py-[24px]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="dot block h-[16px] w-[16px] rounded-full" style={{ backgroundColor: B.copper }} />
        ))}
      </div>
    </div>
  );
}

/** A phone with a front screen and (optionally) a back, so it can flip face down. */
function Phone({ children, className, withBack }: { children: ReactNode; className?: string; withBack?: boolean }) {
  return (
    <div className={cn("phone absolute left-1/2 top-[700px] -ml-[300px] h-[1240px] w-[600px] [perspective:2600px]", className)}>
      <div className={cn("phone-body relative h-full w-full", withBack && "[transform-style:preserve-3d]")}>
        <div className="absolute inset-0 rounded-[92px] p-[16px] shadow-[0_60px_140px_rgba(0,0,0,.6)] ring-[3px] ring-[#2c2622] [backface-visibility:hidden]" style={{ backgroundColor: B.ink }}>
          <div className="screen relative h-full w-full overflow-hidden rounded-[78px] bg-black">
            {children}
            <div className="absolute left-1/2 top-[22px] h-[46px] w-[170px] -translate-x-1/2 rounded-full bg-black" />
          </div>
        </div>
        {withBack && (
          <div className="absolute inset-0 rounded-[92px] bg-gradient-to-br from-[#4a3a33] to-[#1a1411] ring-[3px] ring-[#5a463d] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="absolute right-[44px] top-[44px] grid h-[230px] w-[230px] grid-cols-2 gap-[18px] rounded-[64px] bg-[#211915] p-[26px]">
              {[0, 1, 2].map((i) => (
                <span key={i} className="rounded-full bg-[#0c0908] ring-[6px] ring-[#3a2c26]" />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Lock-screen notification from the cHairside app (matches the app's F1 notification). */
function Notif({ className }: { className?: string }) {
  return (
    <div className={cn("notif flex gap-[20px] rounded-[44px] p-[26px] font-ui backdrop-blur-xl", className)} style={{ backgroundColor: "rgba(255,255,255,0.86)" }}>
      <AppIcon size={68} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between text-[26px]" style={{ color: "rgba(0,0,0,.6)" }}>
          <b className="text-black">cHairside</b>
          <span>now</span>
        </div>
        <div className="mt-[2px] text-[30px] font-semibold text-black">{CLIENT_NAME} · new message</div>
        <div className="mt-[4px] text-[30px] leading-[1.3]" style={{ color: "rgba(0,0,0,.75)" }}>
          “{CLIENT_TEXT}”
        </div>
      </div>
    </div>
  );
}

/* ---------- illustrated backgrounds (full mode only) ---------- */

function NightRoom() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#1c1411] via-[#120d0b] to-[#0a0706]">
      <div className="absolute right-[90px] top-[180px] h-[520px] w-[360px] overflow-hidden rounded-[20px] border-[10px] border-[#241a16] bg-gradient-to-b from-[#2a1f2e] to-[#140f16]">
        <div className="absolute left-1/2 top-0 h-full w-[10px] -translate-x-1/2 bg-[#241a16]" />
        <div className="absolute left-0 top-1/2 h-[10px] w-full -translate-y-1/2 bg-[#241a16]" />
        <div className="absolute right-[40px] top-[50px] h-[90px] w-[90px] rounded-full bg-[#f5f0e6] shadow-[0_0_80px_30px_rgba(245,240,230,.22)]" />
        {[
          [40, 60],
          [120, 200],
          [60, 330],
          [250, 380],
          [210, 150],
        ].map(([x, y], i) => (
          <span key={i} className="absolute h-[6px] w-[6px] rounded-full bg-white/80" style={{ left: x, top: y }} />
        ))}
      </div>
      <div className="absolute left-[120px] top-[520px] h-[150px] w-[220px] rounded-t-[110px] bg-[#241a16]" />
      <div className="absolute left-[222px] top-[670px] h-[420px] w-[16px] bg-[#1f1613]" />
      <div className="absolute -left-[60px] top-[1180px] h-[420px] w-[1200px] rounded-[90px] bg-[#2a1d18]" />
      <div className="absolute -left-[60px] top-[1460px] h-[520px] w-[1200px] rounded-[70px] bg-[#221714]" />
      <div className="absolute left-[60px] top-[1300px] h-[230px] w-[300px] rotate-[-8deg] rounded-[60px]" style={{ backgroundColor: "oklch(0.36 0.08 32)" }} />
      <div className="glow absolute left-1/2 top-[1250px] h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,200,.40)_0%,rgba(220,140,100,.12)_35%,transparent_65%)] opacity-0" />
    </div>
  );
}

function Ceiling() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#1a1310] to-[#090605]">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="absolute h-[70px] w-[1500px] -rotate-[18deg] bg-white/[.045] blur-[6px]" style={{ left: -300, top: 260 + i * 130 }} />
      ))}
      <div className="fan absolute left-[90px] top-[550px] h-[900px] w-[900px] opacity-70 blur-[1.5px]">
        <svg viewBox="-100 -100 200 200" className="h-full w-full">
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M 6 -6 C 30 -22, 88 -20, 92 -4 C 92 6, 40 10, 6 6 Z" fill="#2e211c" />
          ))}
          <circle r="14" fill="#3a2a24" />
          <circle r="5" fill="#1a1310" />
        </svg>
      </div>
      <div className="glow absolute bottom-[-700px] left-1/2 h-[1400px] w-[1400px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,220,190,.28)_0%,transparent_60%)]" />
    </div>
  );
}

function Salon() {
  return (
    <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${B.bg} 0%, ${B.warm} 45%, oklch(0.88 0.05 50) 100%)` }}>
      <div className="rays absolute -left-[400px] -top-[500px] h-[1600px] w-[1600px] bg-[repeating-conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,.5)_0_6deg,transparent_6deg_16deg)] [mask-image:radial-gradient(circle,black_10%,transparent_65%)]" />
      <div className="absolute left-1/2 top-[420px] h-[860px] w-[860px] -translate-x-1/2 rounded-full border-[26px] border-white bg-gradient-to-br from-white/60 to-[#efe4d2]/60 shadow-[0_0_120px_30px_rgba(255,255,255,.7)]" />
      <div className="absolute left-[40px] top-[1060px] h-[26px] w-[260px] rounded-full" style={{ backgroundColor: "oklch(0.62 0.08 50)" }} />
      <div className="absolute left-[90px] top-[960px] h-[100px] w-[110px] rounded-b-[40px]" style={{ backgroundColor: B.copper }} />
      {[-30, 0, 30].map((r, i) => (
        <div key={i} className="absolute left-[130px] top-[830px] h-[150px] w-[40px] origin-bottom rounded-full" style={{ rotate: `${r}deg`, backgroundColor: B.forest }} />
      ))}
      <div className="absolute left-1/2 top-[1380px] h-[640px] w-[640px] -translate-x-1/2 rounded-t-[220px]" style={{ backgroundColor: B.ink }} />
      <div className="absolute left-1/2 top-[1440px] h-[520px] w-[520px] -translate-x-1/2 rounded-t-[180px] bg-[#26201c]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function Reel1047({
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
      tl.set(q(".ost, .w, .pop, .typing, .s3-in, .s3-reply, .card, .s4-time, .notif"), { autoAlpha: 0 }, 0);

      /* ---------- helpers ---------- */
      // Soft push-through cut: outgoing shot pushes past the lens and blurs; incoming settles in.
      const scene = (id: string, start: number, end: number) => {
        const el = q(`[data-scene="${id}"]`);
        if (start <= 0) tl.set(el, { autoAlpha: 1, scale: 1, filter: "blur(0px)" }, 0);
        else tl.fromTo(el, { autoAlpha: 0, scale: 0.9, filter: "blur(16px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ...ni }, start - 0.12);
        // Drop the filter between transitions so steady shots composite without an extra filter pass.
        tl.set(el, { filter: "none" }, Math.max(0, start + 0.34));
        if (end < REEL_DURATION)
          tl.fromTo(el, { filter: "blur(0px)" }, { autoAlpha: 0, scale: 1.12, filter: "blur(16px)", duration: 0.3, ease: "power2.in", ...ni }, end - 0.16);
      };
      // Pill in, then words land one by one with a soft upward pop.
      const say = (s: string, t: number, per = 0.11) => {
        tl.fromTo(q(s), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, t);
        tl.fromTo(q(`${s} .w`), { autoAlpha: 0, y: 26, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.28, stagger: per, ...ni }, t + 0.06);
      };
      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      const buzz = (s: string, t: number) => {
        tl.fromTo(q(s), { x: -9, rotation: -0.8 }, { x: 9, rotation: 0.8, duration: 0.045, repeat: 9, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.45);
      };
      const hide = (s: string, t: number, d = 0.25) => tl.to(q(s), { autoAlpha: 0, y: -30, duration: d, ease: "power2.in" }, t);

      CUTS.forEach((start, i) => {
        const end = CUTS[i + 1] ?? REEL_DURATION;
        tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.06, duration: end - start, ease: "none", ...ni }, start);
      });

      /* ===== S1 0–3 · couch, 10:47pm, phone lights up ===== */
      scene("s1", 0, 3);
      say(".s1-ost", 0.15, 0.12);
      tl.fromTo(q(".s1 .screen-off"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, ...ni }, 0.55);
      tl.fromTo(q(".s1 .glow"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ...ni }, 0.55);
      buzz(".s1 .phone, .s1 .notif", 0.6);
      tl.fromTo(q(".s1 .notif"), { autoAlpha: 0, y: -80, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.7)", ...ni }, 0.7);
      tl.to(q(".s1 .phone"), { y: -120, scale: 1.08, duration: 1.3, ease: "power2.inOut" }, 1.45);
      tl.fromTo(q(".s1 .notif"), { scale: 1 }, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, 1.6);

      /* ===== S2 3–7 · staring at the ceiling, two bad options ===== */
      scene("s2", 3, 7);
      tl.fromTo(q(".fan"), { rotation: 0 }, { rotation: 140, duration: 4.4, ease: "none", ...ni }, 2.9);
      say(".s2-a", 3.15, 0.1);
      pop(".s2-sun", 3.85, 0.28);
      tl.to(q(".s2-a"), { autoAlpha: 0.35, scale: 0.92, y: -10, duration: 0.3 }, 5.05);
      hide(".s2-sun", 5.0);
      say(".s2-b", 5.15, 0.085);
      pop(".s2-clock", 5.35);
      tl.fromTo(q(".s2-clock .min"), { rotation: 282 }, { rotation: 282 + 360 * 10, duration: 1.4, ease: "power2.inOut", ...ni }, 5.5);
      tl.fromTo(q(".s2-clock .hr"), { rotation: 323 }, { rotation: 323 + 310, duration: 1.4, ease: "power2.inOut", ...ni }, 5.5);
      pop(".s2-forgot", 6.2);

      /* ===== S3 7–13 · second buzz, the work number replies, phone goes face down ===== */
      scene("s3", 7, 13);
      tl.fromTo(q(".s3 .glow"), { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.3, ...ni }, 7.0);
      buzz(".s3 .phone, .s3 .ov-thread", 7.1);
      tl.fromTo(q(".s3-in"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 7.0);
      tl.fromTo(q(".typing"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", ...ni }, 7.45);
      tl.fromTo(q(".typing .dot"), { y: 0 }, { y: -10, duration: 0.18, yoyo: true, repeat: 5, stagger: 0.09, ease: "sine.inOut", ...ni }, 7.5);
      tl.to(q(".typing"), { autoAlpha: 0, scale: 0.6, duration: 0.15 }, 8.35);
      tl.fromTo(q(".s3-reply"), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "100% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.8)", ...ni }, 8.45);
      buzz(".s3 .phone, .s3 .ov-thread", 8.5);
      say(".s3-ost", 9.45, 0.14);
      tl.to(q(".s3 .phone"), { y: 120, scale: 0.9, duration: 0.8, ease: "power2.inOut" }, 10.85);
      tl.to(q(".s3 .phone-body"), { rotationY: 180, duration: 0.8, ease: "power3.inOut" }, 10.85);
      tl.to(q(".s3 .glow"), { autoAlpha: 0, duration: 0.6 }, 11.15);
      tl.to(q(".s3 .ov-thread"), { autoAlpha: 0, y: 160, duration: 0.5, ease: "power2.in" }, 10.85);
      pop(".s3-moon", 11.9);
      tl.fromTo(q(".s3-moon"), { y: 0 }, { y: -18, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, 12.25);

      /* ===== S4 13–18 · next morning at the chair, the tricky one waits ===== */
      scene("s4", 13, 18);
      tl.fromTo(q(".rays"), { rotation: 0 }, { rotation: 25, duration: 5.4, ease: "none", ...ni }, 12.9);
      tl.fromTo(q(".s4-time"), { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 13.1);
      if (APPROVAL_ON_BY_DEFAULT) {
        tl.fromTo(q(".card"), { autoAlpha: 0, y: 260, scale: 0.92, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "power4.out", ...ni }, 13.45);
        tl.set(q(".card"), { filter: "none" }, 14.2);
        tl.fromTo(q(".card .badge"), { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, 14.2);
        tl.fromTo(q(".card .held"), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.35, ...ni }, 14.4);
      }
      say(".s4-ost", APPROVAL_ON_BY_DEFAULT ? 15.0 : 13.5, 0.12);
      if (APPROVAL_ON_BY_DEFAULT) {
        // She's in control: tap Approve, the draft goes out.
        tl.fromTo(q(".tap"), { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ...ni }, 16.4);
        tl.to(q(".tap"), { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 }, 16.75);
        tl.fromTo(q(".approve"), { backgroundColor: B.ink }, { backgroundColor: B.forest, duration: 0.2, ...ni }, 16.8);
        tl.fromTo(q(".approve .lbl-a"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 16.8);
        tl.fromTo(q(".approve .lbl-b"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25, ...ni }, 16.85);
        tl.to(q(".tap"), { autoAlpha: 0, duration: 0.25 }, 17.1);
      }

      /* ===== S5 18–20 · title card ===== */
      scene("s5", 18, REEL_DURATION + 0.01);
      tl.fromTo(q(".s5-title .w"), { autoAlpha: 0, y: 60, filter: "blur(12px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ...ni }, 18.1);
      tl.fromTo(q(".s5-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut", ...ni }, 18.65);
      pop(".s5-mark", 18.8);
      pop(".s5-cta", 19.0);
      tl.fromTo(q(".s5-cta svg"), { y: -6 }, { y: 8, duration: 0.3, yoyo: true, repeat: 2, ease: "sine.inOut", ...ni }, 19.2);

      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root, dependencies: [mode] },
  );

  const thread = (dark: boolean) => (
    <div className="flex flex-col gap-[26px]">
      <InBubble className="s3-in" stamp="Sun 10:47 PM" dark={dark}>
        {CLIENT_TEXT}
      </InBubble>
      <Typing />
      <AiBubble className="s3-reply" stamp={REPLY_STAMP} dark={dark}>
        {WORK_NUMBER_REPLY}
      </AiBubble>
    </div>
  );

  const threadHeader = (
    <div className="flex items-center gap-[16px] font-ui">
      <Avatar size={68} />
      <div className="min-w-0 flex-1">
        <div className="text-[34px] font-bold" style={{ color: full ? B.ink : "#fff" }}>
          {CLIENT_NAME}
        </div>
        {SHOW_AUTOPILOT_LABEL && (
          <div className="flex items-center gap-[10px] text-[24px]" style={{ color: full ? B.inkSoft : "rgba(255,255,255,.7)" }}>
            <span className="h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
            autopilot ON · in your tone
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      ref={root}
      data-mode={mode}
      className={cn("relative overflow-hidden font-ui text-white", full ? "bg-[#0a0706]" : "bg-transparent")}
      style={{ width: REEL_WIDTH, height: REEL_HEIGHT }}
    >
      <div className="void hidden" />
      <div className="cam absolute inset-0">
        {/* ---------------- S1 · 0–3 ---------------- */}
        <Scene id="s1" className="s1">
          {full && <NightRoom />}
          {full ? (
            <Phone>
              <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, oklch(0.5 0.1 35) 0%, oklch(0.3 0.08 20) 50%, oklch(0.15 0.05 15) 100%)" }} />
              <div className="absolute inset-x-0 top-[110px] text-center font-ui">
                <div className="text-[32px] font-medium text-white/85">Sunday</div>
                <div className="mt-[-4px] text-[180px] font-extralight leading-none tracking-[-0.03em] text-white">10:47</div>
              </div>
              <Notif className="absolute inset-x-[22px] top-[440px]" />
              <div className="screen-off absolute inset-0 bg-black" />
            </Phone>
          ) : (
            <Notif className="absolute left-[110px] top-[820px] w-[860px]" />
          )}
          <div className="absolute inset-x-0 top-[250px] flex justify-center px-[60px]">
            <Ost className="s1-ost">
              <Words text={OST.pov} hl={["10:47pm"]} />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S2 · 3–7 ---------------- */}
        <Scene id="s2">
          {full && <Ceiling />}
          <div className="absolute inset-x-0 top-[230px] flex flex-col items-center gap-[36px] px-[60px]">
            <Ost className="s2-a">
              <Words text={OST.replyNow} hl={["every", "Sunday"]} />
            </Ost>
            <Ost className="s2-b">
              <Words text={OST.waitTill} hl={["forgot"]} />
            </Ost>
          </div>
          <div className="absolute left-[100px] top-[900px] flex w-[620px] flex-col gap-[22px]">
            {[
              ["u free Sunday??", "Sun 10:52 PM"],
              ["any openings this wk", "Sun 11:05 PM"],
              ["can u squeeze me in tmrw", "Sun 10:31 PM"],
            ].map(([t, s], i) => (
              <div key={i} className="s2-sun pop" style={{ marginLeft: i * 70 }}>
                <InBubble stamp={s} dark>
                  {t}
                </InBubble>
              </div>
            ))}
          </div>
          <div className="s2-clock pop absolute left-[390px] top-[1000px] grid h-[300px] w-[300px] place-items-center rounded-full border-[10px] border-[#f5f0e6] bg-white/10 backdrop-blur-md">
            <div className="hr absolute bottom-1/2 left-1/2 -ml-[6px] h-[80px] w-[12px] origin-bottom rounded-full bg-[#f5f0e6]" />
            <div className="min absolute bottom-1/2 left-1/2 -ml-[4px] h-[118px] w-[8px] origin-bottom rounded-full" style={{ backgroundColor: B.copperLight }} />
            <div className="h-[24px] w-[24px] rounded-full bg-[#f5f0e6]" />
          </div>
          <div className="s2-forgot pop absolute left-[120px] top-[1350px]">
            <InBubble>hellooo?? did u see my text</InBubble>
          </div>
        </Scene>

        {/* ---------------- S3 · 7–13 ---------------- */}
        <Scene id="s3" className="s3">
          {full && <NightRoom />}
          {full ? (
            <Phone withBack className="top-[640px]">
              <div className="absolute inset-0" style={{ backgroundColor: B.appBg }} />
              <div className="absolute inset-x-0 top-[86px] flex items-center gap-[10px] border-b px-[24px] pb-[20px]" style={{ borderColor: B.rule }}>
                <ChevronLeft size={42} style={{ color: B.ink }} />
                {threadHeader}
              </div>
              {SHOW_AUTOPILOT_LABEL && (
                <div className="absolute inset-x-0 top-[200px] flex items-center justify-between border-b-2 border-dashed px-[30px] py-[12px] font-ui text-[24px]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.ink }}>
                  <span>AI is replying like you</span>
                  <span className="font-bold" style={{ color: B.copperDeep }}>
                    PAUSE
                  </span>
                </div>
              )}
              <div className="absolute inset-x-[26px] top-[290px]">{thread(false)}</div>
            </Phone>
          ) : (
            <div className="ov-thread absolute left-[90px] top-[700px] w-[900px] rounded-[56px] p-[40px] backdrop-blur-xl" style={{ backgroundColor: "rgba(15,14,12,0.62)" }}>
              <div className="mb-[30px]">{threadHeader}</div>
              {thread(true)}
            </div>
          )}
          <div className="absolute inset-x-0 top-[250px] flex justify-center px-[60px]">
            <Ost className="s3-ost">
              <Words text={OST.spoken} hl={["work", "number"]} />
            </Ost>
          </div>
          <div className="s3-moon pop absolute left-1/2 top-[470px] -ml-[60px] grid h-[120px] w-[120px] place-items-center rounded-full bg-white/10 backdrop-blur-md">
            <Moon size={64} color={B.warm} fill={B.warm} />
          </div>
        </Scene>

        {/* ---------------- S4 · 13–18 ---------------- */}
        <Scene id="s4">
          {full && <Salon />}
          <div className="absolute inset-x-0 top-[200px] flex flex-col items-center gap-[28px] px-[60px]">
            <div className={cn("s4-time rounded-full px-[30px] py-[12px] text-[28px] font-bold tracking-[0.08em] text-white", mono)} style={{ backgroundColor: "rgba(15,14,12,0.72)" }}>
              NEXT MORNING
            </div>
            <Ost className="s4-ost">
              <Words text={OST.tricky} hl={["waits"]} />
            </Ost>
          </div>
          {APPROVAL_ON_BY_DEFAULT && (
            <div className="card absolute left-[90px] top-[620px] w-[900px] rounded-[48px] border p-[44px] font-ui shadow-[0_40px_80px_rgba(15,14,12,.22)]" style={{ backgroundColor: "#fff", borderColor: B.rule, color: B.ink }}>
              <div className="flex items-center justify-between">
                <div className={cn("badge rounded-full px-[24px] py-[10px] text-[24px] font-bold tracking-[0.08em]", mono)} style={{ backgroundColor: B.copperTint, color: B.copperDeep, border: `2px solid ${B.copper}` }}>
                  NEEDS YOU
                </div>
                <div className="flex items-center gap-[10px]">
                  {[1, 1, 0].map((on, i) => (
                    <span key={i} className="h-[16px] w-[16px] rounded-full" style={{ backgroundColor: on ? B.copper : B.ruleHard }} />
                  ))}
                </div>
              </div>
              <div className="mt-[30px] flex items-center gap-[18px]">
                <Avatar size={72} />
                <div>
                  <div className="text-[34px] font-bold">{CLIENT_NAME}</div>
                  <div className="text-[24px]" style={{ color: B.inkSoft }}>
                    {PRICING_RULE}
                  </div>
                </div>
              </div>
              <div className="mt-[22px] rounded-[28px] rounded-tl-[8px] px-[28px] py-[18px] text-[36px] font-medium leading-[1.3]" style={{ backgroundColor: B.smsIncoming }}>
                “{PRICING_QUESTION}”
              </div>
              <div className="held mt-[22px] rounded-[28px] border-[3px] border-dashed px-[28px] py-[20px]" style={{ backgroundColor: B.copperTint, borderColor: B.copper }}>
                <div className={cn("text-[20px] font-bold tracking-[0.06em]", mono)} style={{ color: B.copperDeep }}>
                  DRAFT · AI WROTE THIS IN YOUR VOICE
                </div>
                <div className="mt-[8px] text-[34px] leading-[1.3]">{PRICING_DRAFT}</div>
              </div>
              <div className="relative mt-[30px] flex gap-[20px]">
                <div className="approve relative grid h-[104px] flex-1 place-items-center overflow-hidden rounded-[26px] text-[36px] font-bold text-white" style={{ backgroundColor: B.ink }}>
                  <span className="lbl-a col-start-1 row-start-1">Approve</span>
                  <span className="lbl-b col-start-1 row-start-1 flex items-center gap-3 opacity-0">
                    <Check size={40} strokeWidth={3} /> Sent
                  </span>
                </div>
                <div className="grid h-[104px] w-[240px] place-items-center rounded-[26px] border-[3px] text-[34px] font-bold" style={{ borderColor: B.ruleHard }}>
                  <span className="flex items-center gap-3">
                    <PenLine size={32} /> Edit
                  </span>
                </div>
                <div className="tap pointer-events-none absolute left-[250px] top-[40px] h-[110px] w-[110px] rounded-full border-[6px] border-white bg-white/40 opacity-0 shadow-[0_0_0_10px_rgba(15,14,12,.12)]" />
              </div>
            </div>
          )}
        </Scene>

        {/* ---------------- S5 · 18–20 title card ---------------- */}
        {/* Full mode: full-frame end card. Overlay: a floating card, so the footage stays visible around it. */}
        <Scene id="s5" className={full ? "bg-[radial-gradient(circle_at_50%_35%,#fbfaf7_0%,#f5f0e6_70%,#ece3d2_100%)]" : undefined}>
          <div
            className={cn(
              "absolute flex flex-col items-center text-center",
              full ? "inset-x-0 top-[470px] px-[80px]" : "inset-x-[50px] top-[380px] rounded-[64px] px-[40px] py-[90px] shadow-[0_40px_80px_rgba(15,14,12,.3)]",
            )}
            style={{ color: B.ink, backgroundColor: full ? undefined : "rgba(251,250,247,0.94)" }}
          >
            <div className={cn("s5-title text-[150px] leading-[0.98] tracking-[-0.025em]", serif)}>
              <Words text={OST.title} hl={["reachable"]} hlColor={B.copperDeep} italic={["without", "being", "on", "call"]} />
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
