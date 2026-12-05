"use client";

import { useRef, type ReactNode } from "react";
import { ArrowDown, Check, ChevronLeft, Hand, MessageCircle, Moon, PenLine } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import {
  APPROVAL_ON_BY_DEFAULT,
  CLIENT_NAME,
  CLIENT_TEXT,
  CUTS,
  OST,
  PRICING_QUESTION,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  WORK_NUMBER_LABEL,
  WORK_NUMBER_REPLY,
} from "./script";

/*
 * Two modes, one timeline:
 *  - "full":    illustrated scenes (night couch, ceiling, phone, salon morning) + all graphics.
 *  - "overlay": graphics only on a transparent background, to lay over real footage of the
 *               stylist. The phone art is dropped; the texts float as cards instead.
 */
export type ReelMode = "full" | "overlay";

const BLUE = "#2f7bf6";
const MINT = "#3ee08f";
const AMBER = "#ffb020";

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

/** Words split into spans so the timeline can reveal them one at a time. */
function Words({ text, hl = [], hlColor = MINT }: { text: string; hl?: string[]; hlColor?: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="w mr-[0.26em] inline-block last:mr-0"
          style={hl.includes(w.replace(/[.,!?]/g, "")) ? { color: hlColor } : undefined}
        >
          {w}
        </span>
      ))}
    </>
  );
}

/** On-screen text: bold white type on a dark pill, readable over any footage. */
function Ost({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "ost max-w-[900px] text-balance rounded-[34px] bg-black/60 px-[40px] py-[22px] text-center text-[64px] font-extrabold leading-[1.12] tracking-[-0.01em] text-white shadow-[0_24px_70px_rgba(0,0,0,.35)] backdrop-blur-md",
        className,
      )}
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

function Avatar({ size = 64 }: { size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f7a8c4] to-[#b86bd8] font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.46 }}
    >
      {CLIENT_NAME[0]}
    </div>
  );
}

function InBubble({ children, className, stamp }: { children: ReactNode; className?: string; stamp?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-[8px]", className)}>
      <div className="rounded-[36px] rounded-bl-[10px] bg-[#e9e9ee] px-[30px] py-[18px] text-[36px] font-medium leading-[1.25] text-[#111]">
        {children}
      </div>
      {stamp && <div className="px-3 text-[22px] font-medium text-white/55">{stamp}</div>}
    </div>
  );
}

function OutBubble({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div className={cn("flex flex-col items-end gap-[8px]", className)}>
      <div
        className="rounded-[36px] rounded-br-[10px] px-[30px] py-[18px] text-[36px] font-medium leading-[1.25] text-white"
        style={{ backgroundColor: BLUE }}
      >
        {children}
      </div>
      {label && (
        <div className="flex items-center gap-2 px-3 text-[22px] font-semibold" style={{ color: MINT }}>
          <Check size={22} strokeWidth={3} /> {label}
        </div>
      )}
    </div>
  );
}

function Typing({ className }: { className?: string }) {
  return (
    <div className={cn("typing flex justify-end", className)}>
      <div className="flex gap-[10px] rounded-[36px] rounded-br-[10px] px-[30px] py-[24px]" style={{ backgroundColor: BLUE }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="dot block h-[16px] w-[16px] rounded-full bg-white/90" />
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
        <div className="absolute inset-0 rounded-[92px] bg-[#0b0b0f] p-[16px] shadow-[0_60px_140px_rgba(0,0,0,.6)] ring-[3px] ring-[#2c2c36] [backface-visibility:hidden]">
          <div className="screen relative h-full w-full overflow-hidden rounded-[78px] bg-black">
            {children}
            <div className="absolute left-1/2 top-[22px] h-[46px] w-[170px] -translate-x-1/2 rounded-full bg-black" />
          </div>
        </div>
        {withBack && (
          <div className="absolute inset-0 rounded-[92px] bg-gradient-to-br from-[#3a3f4d] to-[#15171d] ring-[3px] ring-[#454a58] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="absolute right-[44px] top-[44px] grid h-[230px] w-[230px] grid-cols-2 gap-[18px] rounded-[64px] bg-[#1d2027] p-[26px]">
              {[0, 1, 2].map((i) => (
                <span key={i} className="rounded-full bg-[#0c0d10] ring-[6px] ring-[#2b2f38]" />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- illustrated backgrounds (full mode only) ---------- */

function NightRoom() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#0a1026] via-[#070b1a] to-[#04060d]">
      {/* window with moon */}
      <div className="absolute right-[90px] top-[180px] h-[520px] w-[360px] overflow-hidden rounded-[20px] border-[10px] border-[#151c36] bg-gradient-to-b from-[#16224d] to-[#0b1230]">
        <div className="absolute left-1/2 top-0 h-full w-[10px] -translate-x-1/2 bg-[#151c36]" />
        <div className="absolute left-0 top-1/2 h-[10px] w-full -translate-y-1/2 bg-[#151c36]" />
        <div className="absolute right-[40px] top-[50px] h-[90px] w-[90px] rounded-full bg-[#f4f1dc] shadow-[0_0_80px_30px_rgba(244,241,220,.25)]" />
        {[
          [40, 60],
          [120, 200],
          [60, 330],
          [250, 380],
          [210, 150],
        ].map(([x, y], i) => (
          <span key={i} className="star absolute h-[6px] w-[6px] rounded-full bg-white" style={{ left: x, top: y }} />
        ))}
      </div>
      {/* lamp (off) */}
      <div className="absolute left-[120px] top-[520px] h-[150px] w-[220px] rounded-t-[110px] bg-[#121830]" />
      <div className="absolute left-[222px] top-[670px] h-[420px] w-[16px] bg-[#0f1428]" />
      {/* couch */}
      <div className="absolute -left-[60px] top-[1180px] h-[420px] w-[1200px] rounded-[90px] bg-[#141a33]" />
      <div className="absolute -left-[60px] top-[1460px] h-[520px] w-[1200px] rounded-[70px] bg-[#10152b]" />
      <div className="absolute left-[60px] top-[1300px] h-[230px] w-[300px] rotate-[-8deg] rounded-[60px] bg-[#1b2242]" />
      {/* phone light spill */}
      <div className="glow absolute left-1/2 top-[1250px] h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(150,190,255,.45)_0%,rgba(90,130,255,.12)_35%,transparent_65%)] opacity-0" />
    </div>
  );
}

function Ceiling() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#0c1124] to-[#05070f]">
      {/* window-blind light bands on the ceiling */}
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="absolute h-[70px] w-[1500px] -rotate-[18deg] bg-white/[.045] blur-[6px]"
          style={{ left: -300, top: 260 + i * 130 }}
        />
      ))}
      <div className="fan absolute left-[90px] top-[550px] h-[900px] w-[900px] opacity-70 blur-[1.5px]">
        <svg viewBox="-100 -100 200 200" className="h-full w-full">
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M 6 -6 C 30 -22, 88 -20, 92 -4 C 92 6, 40 10, 6 6 Z" fill="#1a2140" />
          ))}
          <circle r="14" fill="#232b50" />
          <circle r="5" fill="#0c1124" />
        </svg>
      </div>
      <div className="glow absolute bottom-[-700px] left-1/2 h-[1400px] w-[1400px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(150,190,255,.32)_0%,transparent_60%)]" />
    </div>
  );
}

function Salon() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#ffe9cf] via-[#f7c9a1] to-[#e39f78]">
      <div className="rays absolute -left-[400px] -top-[500px] h-[1600px] w-[1600px] bg-[repeating-conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,.22)_0_6deg,transparent_6deg_16deg)] [mask-image:radial-gradient(circle,black_10%,transparent_65%)]" />
      {/* ring-light mirror */}
      <div className="absolute left-1/2 top-[420px] h-[860px] w-[860px] -translate-x-1/2 rounded-full border-[26px] border-white/90 bg-gradient-to-br from-[#fff6ea]/70 to-[#e9b896]/50 shadow-[0_0_120px_30px_rgba(255,255,255,.55)]" />
      {/* plant + shelf */}
      <div className="absolute left-[40px] top-[1060px] h-[26px] w-[260px] rounded-full bg-[#b9785a]" />
      <div className="absolute left-[90px] top-[960px] h-[100px] w-[110px] rounded-b-[40px] bg-[#d08a66]" />
      {[-30, 0, 30].map((r, i) => (
        <div key={i} className="absolute left-[130px] top-[830px] h-[150px] w-[40px] origin-bottom rounded-full bg-[#5f9b6e]" style={{ rotate: `${r}deg` }} />
      ))}
      {/* chair back */}
      <div className="absolute left-1/2 top-[1380px] h-[640px] w-[640px] -translate-x-1/2 rounded-t-[220px] bg-[#3b2a26]" />
      <div className="absolute left-1/2 top-[1440px] h-[520px] w-[520px] -translate-x-1/2 rounded-t-[180px] bg-[#4a3530]" />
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
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      const ni = { immediateRender: false };

      tl.set(q(".scene"), { autoAlpha: 0 }, 0);
      tl.set(q(".ost, .w, .pop, .typing, .s3-in, .s3-reply, .card, .s4-time, .notif"), { autoAlpha: 0 }, 0);

      /* ---------- helpers ---------- */
      // Soft push-through cut: outgoing shot pushes past the lens and blurs; incoming settles in.
      const scene = (id: string, start: number, end: number) => {
        const el = q(`[data-scene="${id}"]`);
        if (start <= 0) tl.set(el, { autoAlpha: 1, scale: 1, filter: "blur(0px)" }, 0);
        else
          tl.fromTo(
            el,
            { autoAlpha: 0, scale: 0.9, filter: "blur(16px)" },
            { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ...ni },
            start - 0.12,
          );
        // Drop the filter between transitions: a filtered ancestor + a 3D phone stalls Chromium's compositor.
        tl.set(el, { filter: "none" }, Math.max(0, start + 0.34));
        if (end < REEL_DURATION)
          tl.fromTo(
            el,
            { filter: "blur(0px)" },
            { autoAlpha: 0, scale: 1.12, filter: "blur(16px)", duration: 0.3, ease: "power2.in", ...ni },
            end - 0.16,
          );
      };
      // Pill in, then words land one by one with a soft upward pop.
      const say = (s: string, t: number, per = 0.11) => {
        tl.fromTo(q(s), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, t);
        tl.fromTo(
          q(`${s} .w`),
          { autoAlpha: 0, y: 26, filter: "blur(8px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.28, stagger: per, ...ni },
          t + 0.06,
        );
      };
      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      // Phone haptic buzz.
      const buzz = (s: string, t: number) => {
        tl.fromTo(q(s), { x: -9, rotation: -0.8 }, { x: 9, rotation: 0.8, duration: 0.045, repeat: 9, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.45);
      };
      const hide = (s: string, t: number, d = 0.25) => tl.to(q(s), { autoAlpha: 0, y: -30, duration: d, ease: "power2.in" }, t);

      // Slow camera drift on every shot so nothing sits still.
      CUTS.forEach((start, i) => {
        const end = CUTS[i + 1] ?? REEL_DURATION;
        tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.06, duration: end - start, ease: "none", ...ni }, start);
      });

      /* ===== S1 0–3 · couch, 10:47pm, phone lights up ===== */
      scene("s1", 0, 3);
      say(".s1-ost", 0.15, 0.12);
      tl.fromTo(q(".s1 .screen-off"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, ...ni }, 0.55);
      tl.fromTo(q(".s1 .glow"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ...ni }, 0.55);
      buzz(".s1 .phone", 0.6);
      tl.fromTo(
        q(".s1 .notif"),
        { autoAlpha: 0, y: -80, scale: 0.9 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.7)", ...ni },
        0.7,
      );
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

      /* ===== S3 7–13 · second buzz, work number replies, phone goes face down ===== */
      scene("s3", 7, 13);
      tl.fromTo(q(".s3 .glow"), { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.3, ...ni }, 7.0);
      buzz(".s3 .phone, .s3 .ov-thread", 7.1);
      tl.fromTo(q(".s3-in"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 7.0);
      tl.fromTo(q(".typing"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", ...ni }, 7.45);
      tl.fromTo(q(".typing .dot"), { y: 0 }, { y: -10, duration: 0.18, yoyo: true, repeat: 5, stagger: 0.09, ease: "sine.inOut", ...ni }, 7.5);
      tl.to(q(".typing"), { autoAlpha: 0, scale: 0.6, duration: 0.15 }, 8.35);
      tl.fromTo(
        q(".s3-reply"),
        { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "100% 100%" },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.8)", ...ni },
        8.45,
      );
      buzz(".s3 .phone, .s3 .ov-thread", 8.5);
      say(".s3-ost", 9.45, 0.14);
      // Flip face down: screen light dies with it.
      tl.to(q(".s3 .phone"), { y: 120, scale: 0.9, duration: 0.8, ease: "power2.inOut" }, 10.85);
      tl.to(q(".s3 .phone-body"), { rotationY: 180, duration: 0.8, ease: "power3.inOut" }, 10.85);
      tl.to(q(".s3 .glow"), { autoAlpha: 0, duration: 0.6 }, 11.15);
      tl.to(q(".s3 .ov-thread"), { autoAlpha: 0, y: 160, rotationX: 70, duration: 0.6, ease: "power2.in" }, 10.85);
      pop(".s3-moon", 11.9);
      tl.fromTo(q(".s3-moon"), { y: 0 }, { y: -18, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, 12.25);

      /* ===== S4 13–18 · next morning at the chair, tricky one waits ===== */
      scene("s4", 13, 18);
      tl.fromTo(q(".rays"), { rotation: 0 }, { rotation: 25, duration: 5.4, ease: "none", ...ni }, 12.9);
      tl.fromTo(q(".s4-time"), { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 13.1);
      if (APPROVAL_ON_BY_DEFAULT) {
        tl.fromTo(
          q(".card"),
          { autoAlpha: 0, y: 260, scale: 0.92, filter: "blur(10px)" },
          { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "power4.out", ...ni },
          13.45,
        );
        tl.fromTo(q(".card .badge"), { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, 14.2);
        tl.fromTo(q(".card .held"), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.35, ...ni }, 14.4);
      }
      say(".s4-ost", APPROVAL_ON_BY_DEFAULT ? 15.0 : 13.5, 0.12);
      if (APPROVAL_ON_BY_DEFAULT) {
        // She's in control: tap Approve.
        tl.fromTo(q(".tap"), { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.3, ...ni }, 16.4);
        tl.to(q(".tap"), { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 }, 16.75);
        tl.fromTo(q(".approve"), { backgroundColor: "#111111" }, { backgroundColor: "#16a34a", duration: 0.2, ...ni }, 16.8);
        tl.fromTo(q(".approve .lbl-a"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 16.8);
        tl.fromTo(q(".approve .lbl-b"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25, ...ni }, 16.85);
        tl.to(q(".tap"), { autoAlpha: 0, duration: 0.25 }, 17.1);
      }

      /* ===== S5 18–20 · title card ===== */
      scene("s5", 18, REEL_DURATION + 0.01);
      tl.fromTo(
        q(".s5-title .w"),
        { autoAlpha: 0, y: 60, filter: "blur(12px)" },
        { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07, ...ni },
        18.1,
      );
      tl.fromTo(q(".s5-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut", ...ni }, 18.65);
      pop(".s5-cta", 18.95);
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

  const thread = (
    <div className="flex flex-col gap-[26px]">
      <InBubble className="s3-in" stamp="Sun 10:47 PM">
        {CLIENT_TEXT}
      </InBubble>
      <Typing />
      <OutBubble className="s3-reply" label={WORK_NUMBER_LABEL}>
        {WORK_NUMBER_REPLY}
      </OutBubble>
    </div>
  );

  return (
    <div
      ref={root}
      data-mode={mode}
      className={cn("relative overflow-hidden font-sans text-white", full ? "bg-[#05070f]" : "bg-transparent")}
      style={{ width: REEL_WIDTH, height: REEL_HEIGHT }}
    >
      <div className="cam absolute inset-0">
        {/* ---------------- S1 · 0–3 ---------------- */}
        <Scene id="s1" className="s1">
          {full && <NightRoom />}
          {full ? (
            <Phone>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#3b4fa8_0%,#1a2260_40%,#0a0d24_100%)]" />
              <div className="absolute inset-x-0 top-[110px] text-center">
                <div className="text-[34px] font-semibold text-white/80">Sunday</div>
                <div className="mt-[-6px] text-[176px] font-bold leading-none tracking-[-0.04em] text-white/95">10:47</div>
              </div>
              <Notif className="absolute inset-x-[22px] top-[430px]" />
              <div className="screen-off absolute inset-0 bg-black" />
            </Phone>
          ) : (
            <Notif className="absolute left-[110px] top-[820px] w-[860px] bg-black/55" />
          )}
          <div className="absolute inset-x-0 top-[250px] flex justify-center px-[60px]">
            <Ost className="s1-ost">
              <Words text={OST.pov} hl={["10:47pm"]} hlColor="#9cc0ff" />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S2 · 3–7 ---------------- */}
        <Scene id="s2">
          {full && <Ceiling />}
          <div className="absolute inset-x-0 top-[230px] flex flex-col items-center gap-[36px] px-[60px]">
            <Ost className="s2-a">
              <Words text={OST.replyNow} hl={["every", "Sunday"]} hlColor="#ff8a8a" />
            </Ost>
            <Ost className="s2-b">
              <Words text={OST.waitTill} hl={["forgot"]} hlColor="#ffd27a" />
            </Ost>
          </div>
          {/* "Reply now" → the Sunday-night texts never stop */}
          <div className="absolute left-[100px] top-[900px] flex w-[620px] flex-col gap-[22px]">
            {[
              ["u free Sunday??", "Sun 10:52 PM"],
              ["any openings this wk", "Sun 11:05 PM"],
              ["can u squeeze me in tmrw", "Sun 10:31 PM"],
            ].map(([t, s], i) => (
              <div key={i} className="s2-sun pop" style={{ marginLeft: i * 70 }}>
                <InBubble stamp={s}>{t}</InBubble>
              </div>
            ))}
          </div>
          {/* "Wait till morning" → the clock spins, she wonders */}
          <div className="s2-clock pop absolute left-[390px] top-[1000px] grid h-[300px] w-[300px] place-items-center rounded-full border-[10px] border-white/80 bg-white/10 backdrop-blur-md">
            <div className="hr absolute bottom-1/2 left-1/2 h-[80px] w-[12px] -ml-[6px] origin-bottom rounded-full bg-white" />
            <div className="min absolute bottom-1/2 left-1/2 h-[118px] w-[8px] -ml-[4px] origin-bottom rounded-full bg-[#ffd27a]" />
            <div className="h-[24px] w-[24px] rounded-full bg-white" />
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
              <div className="absolute inset-0 bg-[#0d0d12]" />
              <div className="absolute inset-x-0 top-[86px] flex items-center gap-[16px] border-b border-white/10 px-[30px] pb-[22px]">
                <ChevronLeft size={42} className="text-[#6aa2ff]" />
                <Avatar />
                <div className="text-[34px] font-semibold">{CLIENT_NAME}</div>
              </div>
              <div className="absolute inset-x-[26px] top-[250px]">{thread}</div>
            </Phone>
          ) : (
            <div className="ov-thread absolute left-[90px] top-[720px] w-[900px] rounded-[56px] bg-black/55 p-[40px] backdrop-blur-xl">
              {thread}
            </div>
          )}
          <div className="absolute inset-x-0 top-[250px] flex justify-center px-[60px]">
            <Ost className="s3-ost">
              <Words text={OST.spoken} hl={["work", "number"]} />
            </Ost>
          </div>
          <div className="s3-moon pop absolute left-1/2 top-[520px] -ml-[60px] grid h-[120px] w-[120px] place-items-center rounded-full bg-white/10 backdrop-blur-md">
            <Moon size={64} className="text-[#f4f1dc]" fill="#f4f1dc" />
          </div>
        </Scene>

        {/* ---------------- S4 · 13–18 ---------------- */}
        <Scene id="s4">
          {full && <Salon />}
          <div className="absolute inset-x-0 top-[200px] flex flex-col items-center gap-[28px] px-[60px]">
            <div className="s4-time rounded-full bg-black/45 px-[30px] py-[12px] text-[34px] font-bold text-white backdrop-blur-md">Next morning</div>
            <Ost className="s4-ost">
              <Words text={OST.tricky} hl={["waits"]} hlColor={AMBER} />
            </Ost>
          </div>
          {APPROVAL_ON_BY_DEFAULT && (
            <div className="card absolute left-[100px] top-[640px] w-[880px] rounded-[56px] bg-white p-[44px] text-[#111] shadow-[0_50px_120px_rgba(80,30,10,.35)]">
              <div className="flex items-center justify-between">
                <div className="badge flex items-center gap-[12px] rounded-full px-[26px] py-[12px] text-[32px] font-bold" style={{ backgroundColor: "#fff1d6", color: "#a35a00" }}>
                  <Hand size={32} strokeWidth={2.5} /> Needs your OK
                </div>
                <div className="text-[28px] font-semibold text-black/45">Pricing question</div>
              </div>
              <div className="mt-[34px] flex items-start gap-[20px]">
                <Avatar size={76} />
                <div>
                  <div className="text-[30px] font-semibold text-black/55">{CLIENT_NAME}</div>
                  <div className="mt-[8px] rounded-[32px] rounded-tl-[10px] bg-[#efeff3] px-[28px] py-[18px] text-[38px] font-medium leading-[1.25]">
                    {PRICING_QUESTION}
                  </div>
                </div>
              </div>
              <div className="held mt-[30px] flex items-center gap-[14px] rounded-[24px] border-2 border-dashed border-black/15 px-[24px] py-[18px] text-[30px] font-semibold text-black/60">
                <MessageCircle size={32} /> Reply held until you approve
              </div>
              <div className="relative mt-[34px] flex gap-[20px]">
                <div className="approve relative grid h-[104px] flex-1 place-items-center overflow-hidden rounded-full bg-[#111] text-[38px] font-bold text-white">
                  <span className="lbl-a col-start-1 row-start-1">Approve</span>
                  <span className="lbl-b col-start-1 row-start-1 flex items-center gap-3 opacity-0">
                    <Check size={40} strokeWidth={3} /> Approved
                  </span>
                </div>
                <div className="grid h-[104px] w-[260px] place-items-center rounded-full border-[3px] border-black/15 text-[36px] font-bold">
                  <span className="flex items-center gap-3">
                    <PenLine size={34} /> Edit
                  </span>
                </div>
                <div className="tap pointer-events-none absolute left-[230px] top-[40px] h-[110px] w-[110px] rounded-full border-[6px] border-white bg-white/40 opacity-0 shadow-[0_0_0_10px_rgba(0,0,0,.12)]" />
              </div>
            </div>
          )}
        </Scene>

        {/* ---------------- S5 · 18–20 title card ---------------- */}
        <Scene id="s5" className="bg-[radial-gradient(circle_at_50%_35%,#1a2350_0%,#07091a_60%,#030408_100%)]">
          <div className="absolute inset-x-0 top-[560px] flex flex-col items-center px-[80px] text-center">
            <div className="s5-title text-[118px] font-extrabold leading-[1.02] tracking-[-0.03em]">
              <Words text={OST.title} hl={["reachable"]} hlColor={MINT} />
            </div>
            <div className="s5-line mt-[50px] h-[8px] w-[360px] origin-left rounded-full" style={{ backgroundColor: MINT }} />
            <div className="s5-cta pop mt-[70px] flex items-center gap-[16px] rounded-full bg-white px-[46px] py-[24px] text-[48px] font-bold text-black">
              {OST.cta} <ArrowDown size={46} strokeWidth={3} />
            </div>
          </div>
        </Scene>
      </div>
    </div>
  );
}

function Notif({ className }: { className?: string }) {
  return (
    <div className={cn("notif rounded-[44px] bg-white/20 p-[26px] backdrop-blur-xl", className)}>
      <div className="flex items-center gap-[18px]">
        <div className="grid h-[64px] w-[64px] place-items-center rounded-[18px] bg-[#34c759]">
          <MessageCircle size={38} className="text-white" fill="white" />
        </div>
        <div className="flex-1 text-[32px] font-bold">{CLIENT_NAME}</div>
        <div className="text-[26px] text-white/65">now</div>
      </div>
      <div className="mt-[12px] text-[34px] font-medium leading-[1.25] text-white">{CLIENT_TEXT}</div>
    </div>
  );
}
