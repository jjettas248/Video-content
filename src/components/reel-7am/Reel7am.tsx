"use client";

import { useRef, type ReactNode } from "react";
import { ArrowDown, CalendarX2, Check, ChevronLeft, PenLine, RefreshCw } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import {
  APPROVAL_RULE,
  BRAND as B,
  CAL_SYNC,
  CLIENT_NAME,
  CLIENT_SERVICE,
  CLIENT_STAMP,
  CLIENT_TEXT,
  CUTS,
  DEPOSIT_KEPT,
  DRAFT_REPLY,
  OST,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  SENT_STAMP,
} from "./script";

/*
 * Script 5 – "The 7am cancel text". Screen recording only: one big phone running the
 * cHairsideAI app, with on-screen text above it.
 *   S1 0–3    lock screen, 7:02, the cancel text lands
 *   S2 3–13   the thread: draft waits (ask-first) → Approve → sent → 10:00 cancelled + freed
 *   S3 13–21  her morning view: Today, 10:00 open, the cancel logged
 *   S4 21–25  end card: "No 7am scramble." + wordmark + Link in bio
 * Avoid CSS filter on anything with preserve-3d (headless Chromium stalls); nothing here is 3D.
 */

const serif = "font-serif";
const mono = "font-brandmono";

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function Words({ text, hl = [], hlColor = B.copperLight, italic = [] }: { text: string; hl?: string[]; hlColor?: string; italic?: string[] }) {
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

function Ost({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "ost max-w-[960px] text-balance rounded-[30px] px-[40px] py-[20px] text-center font-ui text-[58px] font-bold leading-[1.12] tracking-[-0.02em] text-white shadow-[0_20px_40px_rgba(15,14,12,.18)]",
        className,
      )}
      style={{ backgroundColor: "rgba(15,14,12,0.86)" }}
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

function Avatar({ size = 64, letter = CLIENT_NAME[0], bg = "oklch(0.92 0.05 60)" }: { size?: number; letter?: string; bg?: string }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-ui font-bold" style={{ width: size, height: size, fontSize: size * 0.42, background: bg, color: B.ink }}>
      {letter}
    </div>
  );
}

function Tag({ children, tone = "ai", className }: { children: ReactNode; tone?: "ai" | "you" | "open"; className?: string }) {
  const s =
    tone === "you"
      ? { backgroundColor: B.ink, color: "#fff" }
      : tone === "open"
        ? { backgroundColor: B.forestTint, color: B.forest, border: `2px solid ${B.forest}` }
        : { backgroundColor: B.copperTint, color: B.copperDeep, border: `2px solid ${B.copper}` };
  return (
    <span className={cn(mono, "whitespace-nowrap rounded-full px-[16px] py-[5px] text-[19px] font-bold tracking-[0.06em]", className)} style={s}>
      {children}
    </span>
  );
}

/** Large phone, flat (no 3D), that fills most of the frame like a screen recording. */
function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("phone absolute left-[140px] top-[330px] h-[1560px] w-[800px]", className)}>
      <div className="absolute inset-0 rounded-[110px] p-[16px] shadow-[0_60px_140px_rgba(15,14,12,.35)] ring-[3px] ring-[#2c2622]" style={{ backgroundColor: B.ink }}>
        <div className="screen relative h-full w-full overflow-hidden rounded-[96px]" style={{ backgroundColor: B.appBg }}>
          {children}
          <div className="absolute left-1/2 top-[24px] h-[50px] w-[180px] -translate-x-1/2 rounded-full bg-black" />
        </div>
      </div>
    </div>
  );
}

function StatusBar({ time, light }: { time: string; light?: boolean }) {
  return (
    <div className="absolute inset-x-0 top-[30px] flex items-center justify-between px-[70px] font-ui text-[30px] font-semibold" style={{ color: light ? "#fff" : B.ink }}>
      <span>{time}</span>
      <span className="flex items-center gap-[8px]">
        <span className="flex items-end gap-[4px]">
          {[10, 15, 20, 25].map((h) => (
            <span key={h} className="w-[6px] rounded-[2px]" style={{ height: h, backgroundColor: "currentColor" }} />
          ))}
        </span>
        <span className="ml-[8px] h-[22px] w-[44px] rounded-[7px] border-[3px] p-[2px]" style={{ borderColor: "currentColor" }}>
          <span className="block h-full w-[70%] rounded-[3px]" style={{ backgroundColor: "currentColor" }} />
        </span>
      </span>
    </div>
  );
}

function Tap({ className }: { className?: string }) {
  return <div className={cn("tap pointer-events-none absolute h-[110px] w-[110px] rounded-full border-[6px] border-white bg-white/40 opacity-0 shadow-[0_0_0_10px_rgba(15,14,12,.15)]", className)} />;
}

/** Warm "morning light" backdrop behind the phone. */
function Morning({ dawn }: { dawn?: boolean }) {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: dawn
          ? "linear-gradient(180deg, oklch(0.86 0.06 60) 0%, oklch(0.80 0.08 45) 45%, oklch(0.62 0.10 32) 100%)"
          : `linear-gradient(180deg, ${B.bg} 0%, ${B.warm} 50%, oklch(0.88 0.05 50) 100%)`,
      }}
    >
      <div className="rays absolute -left-[500px] -top-[560px] h-[1700px] w-[1700px] bg-[repeating-conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,.45)_0_6deg,transparent_6deg_16deg)] [mask-image:radial-gradient(circle,black_10%,transparent_65%)]" />
      <div className="sun absolute -left-[140px] -top-[160px] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(255,246,230,.95)_0%,rgba(255,226,190,.45)_35%,transparent_70%)]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function Reel7am({ autoplay = true, onReady }: { autoplay?: boolean; onReady?: (h: ReelHandle) => void }) {
  const root = useRef<HTMLDivElement>(null);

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
      tl.set(q(".ost, .w, .pop, .notif, .s2-in, .s2-card, .s2-sent, .s2-cal, .s2-cal .deposit, .s3-row, .s3-log, .s3-stats"), { autoAlpha: 0 }, 0);

      /* ---------- helpers ---------- */
      const scene = (id: string, start: number, end: number) => {
        const el = q(`[data-scene="${id}"]`);
        if (start <= 0) tl.set(el, { autoAlpha: 1, scale: 1, filter: "blur(0px)" }, 0);
        else tl.fromTo(el, { autoAlpha: 0, scale: 0.9, filter: "blur(16px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ...ni }, start - 0.12);
        tl.set(el, { filter: "none" }, Math.max(0, start + 0.34));
        if (end < REEL_DURATION)
          tl.fromTo(el, { filter: "blur(0px)" }, { autoAlpha: 0, scale: 1.12, filter: "blur(16px)", duration: 0.3, ease: "power2.in", ...ni }, end - 0.16);
      };
      const say = (s: string, t: number, per = 0.1) => {
        tl.fromTo(q(s), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, t);
        tl.fromTo(q(`${s} .w`), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.26, stagger: per, ...ni }, t + 0.06);
      };
      const unsay = (s: string, t: number) => tl.to(q(s), { autoAlpha: 0, y: -24, scale: 0.96, duration: 0.22, ease: "power2.in" }, t);
      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      const buzz = (s: string, t: number) => {
        tl.fromTo(q(s), { x: -9, rotation: -0.6 }, { x: 9, rotation: 0.6, duration: 0.045, repeat: 9, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.45);
      };
      const tap = (s: string, t: number) => {
        tl.fromTo(q(s), { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.28, ...ni }, t);
        tl.to(q(s), { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 }, t + 0.32);
        tl.to(q(s), { autoAlpha: 0, duration: 0.25 }, t + 0.7);
      };

      // Slow push-in on every shot, like a hand-held screen recording.
      CUTS.forEach((start, i) => {
        const end = CUTS[i + 1] ?? REEL_DURATION;
        tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.035, duration: end - start, ease: "none", ...ni }, start);
      });

      /* ===== S1 0–3 · 7:02am, the cancel text lands ===== */
      scene("s1", 0, 3);
      tl.fromTo(q(".s1 .sun"), { scale: 0.7 }, { scale: 1.1, duration: 3.2, ease: "none", ...ni }, 0);
      tl.fromTo(q(".s1 .screen-off"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25, ...ni }, 0.35);
      buzz(".s1 .phone", 0.4);
      tl.fromTo(q(".s1 .notif"), { autoAlpha: 0, y: -90, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.7)", ...ni }, 0.5);
      say(".s1-ost", 0.9, 0.1);
      tl.to(q(".s1 .phone"), { y: -40, scale: 1.12, transformOrigin: "50% 30%", duration: 1.6, ease: "power2.inOut" }, 1.3);
      tl.fromTo(q(".s1 .notif"), { scale: 1 }, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, 1.9);

      /* ===== S2 3–13 · the reply waits for her, she approves, the slot frees up ===== */
      scene("s2", 3, 13);
      tl.fromTo(q(".s2-in"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 3.1);
      say(".s2-a", 3.35, 0.09);
      // Approval card rises with the draft.
      tl.fromTo(q(".s2-card"), { autoAlpha: 0, y: 300, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: "power4.out", ...ni }, 3.9);
      tl.fromTo(q(".s2-card .badge"), { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, 4.6);
      tl.fromTo(q(".s2-card .draft-line"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.35, ...ni }, 4.75);
      // Punch in on the card while she reads it.
      tl.to(q(".s2 .phone"), { scale: 1.1, y: -60, transformOrigin: "50% 55%", duration: 0.9, ease: "power2.inOut" }, 5.6);
      unsay(".s2-a", 6.55);
      say(".s2-b", 6.75, 0.08);
      tap(".s2-card .tap", 7.55);
      tl.fromTo(q(".s2-card .approve"), { backgroundColor: B.ink }, { backgroundColor: B.forest, duration: 0.2, ...ni }, 7.9);
      tl.fromTo(q(".s2-card .lbl-a"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 7.9);
      tl.fromTo(q(".s2-card .lbl-b"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25, ...ni }, 7.95);
      // Card folds into the sent bubble.
      tl.to(q(".s2-card"), { autoAlpha: 0, y: -40, scale: 0.9, duration: 0.35, ease: "power2.in" }, 8.45);
      tl.to(q(".s2 .phone"), { scale: 1, y: 0, duration: 0.7, ease: "power2.inOut" }, 8.5);
      tl.fromTo(q(".s2-sent"), { autoAlpha: 0, scale: 0.5, y: 40, transformOrigin: "100% 100%" }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.8)", ...ni }, 8.7);
      tl.fromTo(q(".s2-sent .stamp"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ...ni }, 9.15);
      // The booking is cancelled in her calendar and the 10:00 opens.
      unsay(".s2-b", 9.85);
      say(".s2-c", 10.05, 0.09);
      tl.fromTo(q(".s2-cal"), { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(1.5)", ...ni }, 10.3);
      tl.fromTo(q(".s2-cal .strike"), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut", ...ni }, 10.95);
      tl.fromTo(q(".s2-cal .sync svg"), { rotation: 0 }, { rotation: 360, duration: 0.7, ease: "power2.inOut", ...ni }, 10.9);
      tl.fromTo(q(".s2-cal .sync"), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.3, ...ni }, 10.9);
      pop(".s2-cal .open", 11.5);
      tl.fromTo(q(".s2-cal .deposit"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "back.out(1.6)", ...ni }, 11.9);
      tl.to(q(".s2 .phone"), { scale: 1.08, y: -110, transformOrigin: "50% 70%", duration: 1.2, ease: "power2.inOut" }, 11.4);

      /* ===== S3 13–21 · her morning view, the cancel already logged ===== */
      scene("s3", 13, 21);
      tl.fromTo(q(".s3 .rays"), { rotation: 0 }, { rotation: 20, duration: 8.4, ease: "none", ...ni }, 12.9);
      tl.fromTo(q(".s3-stats"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.35, ...ni }, 13.2);
      tl.fromTo(q(".s3-row"), { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.14, ...ni }, 13.35);
      say(".s3-ost", 14.3, 0.16);
      tl.to(q(".s3 .phone"), { scale: 1.14, y: 40, transformOrigin: "50% 40%", duration: 1.1, ease: "power2.inOut" }, 15.3);
      tl.fromTo(q(".s3 .row-open"), { boxShadow: "0 0 0 0px rgba(0,0,0,0)" }, { boxShadow: "0 0 0 14px oklch(0.55 0.14 32 / 0.25)", duration: 0.35, yoyo: true, repeat: 3, ...ni }, 15.9);
      tl.to(q(".s3 .phone"), { scale: 1.1, y: -330, transformOrigin: "50% 40%", duration: 1.1, ease: "power2.inOut" }, 17.6);
      tl.fromTo(q(".s3-log"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.15, ...ni }, 17.9);
      pop(".s3-coffee", 18.9);
      tl.fromTo(q(".s3-coffee .steam"), { y: 0, autoAlpha: 0.9 }, { y: -30, autoAlpha: 0, duration: 0.9, stagger: 0.25, repeat: 1, ease: "sine.out", ...ni }, 19.2);

      /* ===== S4 21–25 · end card ===== */
      scene("s4", 21, REEL_DURATION + 0.01);
      tl.fromTo(q(".s4-title .w"), { autoAlpha: 0, y: 60, filter: "blur(12px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.1, ...ni }, 21.1);
      tl.fromTo(q(".s4-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut", ...ni }, 21.6);
      pop(".s4-mark", 21.8);
      pop(".s4-cta", 22.2);
      tl.fromTo(q(".s4-cta svg"), { y: -6 }, { y: 8, duration: 0.3, yoyo: true, repeat: 5, ease: "sine.inOut", ...ni }, 22.6);

      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root },
  );

  const threadHeader = (
    <>
      <div className="absolute inset-x-0 top-[100px] flex items-center gap-[14px] border-b px-[34px] pb-[22px] font-ui" style={{ borderColor: B.rule }}>
        <ChevronLeft size={44} style={{ color: B.ink }} />
        <Avatar size={76} />
        <div className="min-w-0 flex-1">
          <div className="text-[36px] font-bold" style={{ color: B.ink }}>
            {CLIENT_NAME}
          </div>
          <div className="text-[24px]" style={{ color: B.inkSoft }}>
            Today 10:00 · {CLIENT_SERVICE}
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 top-[226px] flex items-center gap-[12px] border-b-2 border-dashed px-[40px] py-[14px] font-ui text-[24px]" style={{ backgroundColor: B.copperTint, borderColor: B.copper, color: B.ink }}>
        <span className="h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
        {APPROVAL_RULE}
      </div>
    </>
  );

  return (
    <div ref={root} className="relative overflow-hidden bg-[#0a0706] font-ui text-white" style={{ width: REEL_WIDTH, height: REEL_HEIGHT }}>
      <div className="void hidden" />
      <div className="cam absolute inset-0">
        {/* ---------------- S1 · 0–3 · lock screen ---------------- */}
        <Scene id="s1" className="s1">
          <Morning dawn />
          <Phone>
            <div className="absolute inset-0" style={{ background: "linear-gradient(165deg, oklch(0.78 0.08 55) 0%, oklch(0.55 0.11 35) 45%, oklch(0.3 0.08 25) 100%)" }} />
            <StatusBar time="7:02" light />
            <div className="absolute inset-x-0 top-[150px] text-center font-ui">
              <div className="text-[36px] font-medium text-white/85">Saturday</div>
              <div className="mt-[-6px] text-[210px] font-extralight leading-none tracking-[-0.03em] text-white">7:02</div>
            </div>
            <div className="notif absolute inset-x-[26px] top-[520px] flex gap-[22px] rounded-[48px] p-[30px] font-ui" style={{ backgroundColor: "rgba(255,255,255,0.9)" }}>
              <AppIcon size={76} />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between text-[28px]" style={{ color: "rgba(0,0,0,.6)" }}>
                  <b className="text-black">cHairside</b>
                  <span>now</span>
                </div>
                <div className="mt-[2px] text-[33px] font-semibold text-black">{CLIENT_NAME} · new message</div>
                <div className="mt-[4px] text-[33px] leading-[1.3]" style={{ color: "rgba(0,0,0,.78)" }}>
                  “{CLIENT_TEXT}”
                </div>
              </div>
            </div>
            <div className="screen-off absolute inset-0 bg-black" />
          </Phone>
          <div className="absolute inset-x-0 top-[80px] flex justify-center px-[50px]">
            <Ost className="s1-ost">
              <Words text={OST.open} hl={["7:02am.", "10:00"]} />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S2 · 3–13 · the thread ---------------- */}
        <Scene id="s2" className="s2">
          <Morning />
          <Phone>
            <StatusBar time="7:03" />
            {threadHeader}
            <div className="absolute inset-x-[34px] top-[320px] flex flex-col gap-[26px]">
              <div className="s2-in flex flex-col items-start gap-[8px]">
                <div className="rounded-[34px] rounded-bl-[10px] px-[30px] py-[18px] font-ui text-[36px] font-medium leading-[1.3]" style={{ backgroundColor: B.smsIncoming, color: B.ink }}>
                  {CLIENT_TEXT}
                </div>
                <div className="px-3 font-ui text-[22px] font-medium" style={{ color: B.inkLight }}>
                  {CLIENT_STAMP}
                </div>
              </div>

              {/* After approval: the app's AI-sent bubble. */}
              <div className="s2-sent flex flex-col items-end gap-[8px]">
                <div className="max-w-[92%] rounded-[34px] rounded-br-[10px] border-[3px] border-dashed px-[30px] py-[18px] font-ui text-[34px] font-medium leading-[1.3]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.ink }}>
                  <div className={cn(mono, "mb-[6px] text-[20px] font-bold tracking-[0.06em]")} style={{ color: B.copperDeep }}>
                    AI · SENT AS YOU
                  </div>
                  {DRAFT_REPLY}
                </div>
                <div className="stamp flex items-center gap-2 px-3 font-ui text-[22px] font-semibold" style={{ color: B.inkSoft }}>
                  <Check size={22} strokeWidth={3} /> {SENT_STAMP}
                </div>
              </div>

              {/* Then: the booking is cancelled in her calendar and the slot opens. */}
              <div className="s2-cal rounded-[36px] border-2 p-[30px] font-ui" style={{ backgroundColor: "#fff", borderColor: B.ruleHard, color: B.ink }}>
                <div className={cn(mono, "flex items-center gap-[10px] text-[20px] font-bold tracking-[0.08em]")} style={{ color: B.inkLight }}>
                  <CalendarX2 size={26} /> TODAY · SAT
                </div>
                <div className="mt-[14px] flex items-center gap-[20px]">
                  <div className="text-[40px] font-bold">10:00</div>
                  <div className="relative">
                    <span className="text-[34px]" style={{ color: B.inkSoft }}>
                      {CLIENT_NAME} · {CLIENT_SERVICE}
                    </span>
                    <span className="strike absolute left-0 top-1/2 h-[4px] w-full origin-left rounded-full" style={{ backgroundColor: B.copperDeep }} />
                  </div>
                </div>
                <div className="mt-[18px] flex items-center justify-between gap-[16px]">
                  <div className="sync flex items-center gap-[10px] whitespace-nowrap text-[22px] font-semibold" style={{ color: B.copperDeep }}>
                    <RefreshCw size={26} strokeWidth={2.6} /> {CAL_SYNC}
                  </div>
                  <span className="open pop">
                    <Tag tone="open" className="text-[21px]">
                      10:00 OPEN
                    </Tag>
                  </span>
                </div>
                <div className="deposit mt-[16px] flex items-center gap-[12px] rounded-[20px] px-[20px] py-[14px] text-[24px] font-semibold" style={{ backgroundColor: B.forestTint, color: B.forest }}>
                  <Check size={26} strokeWidth={3} /> {DEPOSIT_KEPT}
                </div>
              </div>
            </div>

            {/* Composer, anchors the bottom of the screen like the real thread view. */}
            <div className="absolute inset-x-0 bottom-0 border-t px-[34px] pb-[70px] pt-[24px] font-ui" style={{ borderColor: B.rule, backgroundColor: "#fff" }}>
              <div className="flex items-center gap-[16px] rounded-full border-2 px-[30px] py-[20px] text-[28px]" style={{ borderColor: B.ruleHard, color: B.inkLight }}>
                <span className="flex-1">Message {CLIENT_NAME}…</span>
                <Tag>AI DRAFTS</Tag>
              </div>
            </div>

            {/* Ask-first: the draft waits as a NEEDS YOU card. */}
            <div className="s2-card absolute inset-x-[26px] top-[560px] rounded-[48px] border p-[38px] font-ui shadow-[0_40px_80px_rgba(15,14,12,.22)]" style={{ backgroundColor: "#fff", borderColor: B.rule, color: B.ink }}>
              <div className="flex items-center justify-between">
                <div className={cn("badge rounded-full px-[24px] py-[10px] text-[24px] font-bold tracking-[0.08em]", mono)} style={{ backgroundColor: B.copperTint, color: B.copperDeep, border: `2px solid ${B.copper}` }}>
                  NEEDS YOU
                </div>
                <div className="flex items-center gap-[10px]">
                  {[1, 1, 1].map((_, i) => (
                    <span key={i} className="h-[16px] w-[16px] rounded-full" style={{ backgroundColor: B.copper }} />
                  ))}
                </div>
              </div>
              <div className="mt-[24px] flex items-center gap-[18px]">
                <Avatar size={68} />
                <div>
                  <div className="text-[32px] font-bold">{CLIENT_NAME} · cancel today 10:00</div>
                  <div className="text-[23px]" style={{ color: B.inkSoft }}>
                    rule: {APPROVAL_RULE}
                  </div>
                </div>
              </div>
              <div className="mt-[22px] rounded-[28px] border-[3px] border-dashed px-[28px] py-[20px]" style={{ backgroundColor: B.copperTint, borderColor: B.copper }}>
                <div className={cn("text-[19px] font-bold tracking-[0.06em]", mono)} style={{ color: B.copperDeep }}>
                  DRAFT · AI WROTE THIS IN YOUR VOICE
                </div>
                <div className="draft-line mt-[8px] text-[33px] leading-[1.3]">{DRAFT_REPLY}</div>
              </div>
              <div className="draft-line mt-[18px] flex flex-wrap items-center gap-[12px] text-[23px]" style={{ color: B.inkSoft }}>
                <Tag>ON APPROVE</Tag> cancels 10:00 · keeps $50 deposit
              </div>
              <div className="relative mt-[26px] flex gap-[18px]">
                <div className="approve relative grid h-[104px] flex-1 place-items-center overflow-hidden rounded-[26px] text-[36px] font-bold text-white" style={{ backgroundColor: B.ink }}>
                  <span className="lbl-a col-start-1 row-start-1">Approve</span>
                  <span className="lbl-b col-start-1 row-start-1 flex items-center gap-3 opacity-0">
                    <Check size={40} strokeWidth={3} /> Sent
                  </span>
                </div>
                <div className="grid h-[104px] w-[210px] place-items-center rounded-[26px] border-[3px] text-[32px] font-bold" style={{ borderColor: B.ruleHard }}>
                  <span className="flex items-center gap-3">
                    <PenLine size={30} /> Edit
                  </span>
                </div>
                <Tap className="left-[200px] top-[0px]" />
              </div>
            </div>
          </Phone>
          <div className="absolute inset-x-0 top-[80px] flex justify-center px-[50px]">
            <div className="grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
              <Ost className="s2-a">
                <Words text={OST.drafts} hl={["my", "voice."]} />
              </Ost>
              <Ost className="s2-b">
                <Words text={OST.approve} hl={["approve.", "new", "time."]} />
              </Ost>
              <Ost className="s2-c">
                <Words text={OST.freed} hl={["10:00", "deposit"]} />
              </Ost>
            </div>
          </div>
        </Scene>

        {/* ---------------- S3 · 13–21 · morning view ---------------- */}
        <Scene id="s3" className="s3">
          <Morning />
          <Phone>
            <StatusBar time="8:41" />
            <div className="absolute inset-x-[44px] top-[110px] font-ui" style={{ color: B.ink }}>
              <div className={cn(mono, "text-[22px] font-bold tracking-[0.08em]")} style={{ color: B.inkLight }}>
                SATURDAY · 8:41 AM
              </div>
              <div className={cn(serif, "mt-[4px] text-[92px] leading-none")}>
                <span className="italic">Today</span>
              </div>
              <div className="s3-stats mt-[24px] grid grid-cols-3 gap-[14px]">
                {[
                  ["3", "in the chair"],
                  ["1", "slot open"],
                  ["0", "need you"],
                ].map(([n, l]) => (
                  <div key={l} className="rounded-[22px] border py-[16px] text-center" style={{ backgroundColor: "#faf7f0", borderColor: B.rule }}>
                    <div className="text-[48px] font-bold leading-none">{n}</div>
                    <div className={cn(mono, "mt-[8px] text-[17px] font-semibold uppercase tracking-[0.05em]")} style={{ color: B.inkSoft }}>
                      {l}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-[34px] flex flex-col gap-[16px]">
                {[
                  { t: "9:00", n: "Jess Lin", s: "cut + gloss", a: "J", bg: "oklch(0.9 0.05 145)" },
                  { t: "10:00", open: true },
                  { t: "11:30", n: "Mia R.", s: "balayage · inspo saved", a: "M", bg: "oklch(0.9 0.05 300)" },
                  { t: "2:30", n: "Dani", s: "trim", a: "D", bg: "oklch(0.9 0.05 220)" },
                ].map((r) =>
                  r.open ? (
                    <div key={r.t} className="s3-row row-open rounded-[28px] border-[3px] border-dashed p-[24px]" style={{ borderColor: B.copper, backgroundColor: B.copperTint }}>
                      <div className="flex items-center gap-[20px]">
                        <div className="w-[96px] text-[34px] font-bold">{r.t}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-[12px]">
                            <span className="text-[34px] font-bold" style={{ color: B.forest }}>
                              Open
                            </span>
                            <Tag tone="open">FREED</Tag>
                          </div>
                          <div className="mt-[4px] text-[24px] leading-[1.3]" style={{ color: B.inkSoft }}>
                            {CLIENT_NAME} cancelled by text · 7:02 · $50 deposit kept
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div key={r.t} className="s3-row flex items-center gap-[20px] rounded-[28px] border p-[24px]" style={{ backgroundColor: "#fff", borderColor: B.rule }}>
                      <div className="w-[96px] text-[34px] font-bold">{r.t}</div>
                      <Avatar size={64} letter={r.a} bg={r.bg} />
                      <div>
                        <div className="text-[32px] font-bold">{r.n}</div>
                        <div className="text-[24px]" style={{ color: B.inkSoft }}>
                          {r.s}
                        </div>
                      </div>
                    </div>
                  ),
                )}
              </div>

              <div className={cn(mono, "s3-log mt-[40px] text-[20px] font-bold tracking-[0.08em]")} style={{ color: B.inkLight }}>
                WHAT AI DID FOR YOU
              </div>
              <div className="mt-[10px] flex flex-col">
                {[
                  { n: CLIENT_NAME, t: "cancelled 10:00 · $50 deposit kept · offered Thu or Fri", k: "approved" as const, time: "7:03" },
                  { n: "Jess Lin", t: "prep reminder · confirmed", k: "auto" as const, time: "6:30" },
                ].map((e) => (
                  <div key={e.n} className="s3-log flex items-center gap-[14px] border-b-2 border-dashed py-[18px] text-[25px]" style={{ borderColor: B.rule }}>
                    <span className={cn(mono, "w-[70px] text-[19px]")} style={{ color: B.inkLight }}>
                      {e.time}
                    </span>
                    <span className="flex-1">
                      <b>{e.n}</b> <span style={{ color: B.inkSoft }}>{e.t}</span>
                    </span>
                    <Tag tone={e.k === "approved" ? "you" : "ai"}>{e.k.toUpperCase()}</Tag>
                  </div>
                ))}
              </div>
            </div>
          </Phone>
          <div className="s3-coffee pop absolute right-[60px] top-[1480px] grid h-[190px] w-[190px] place-items-center rounded-full bg-white shadow-[0_30px_60px_rgba(15,14,12,.25)]">
            <div className="absolute top-[22px] flex gap-[14px]">
              {[0, 1, 2].map((i) => (
                <span key={i} className="steam block h-[34px] w-[8px] rounded-full" style={{ backgroundColor: B.copperLight }} />
              ))}
            </div>
            <div className="mt-[34px] h-[72px] w-[92px] rounded-b-[34px] rounded-t-[8px]" style={{ backgroundColor: B.copper }} />
          </div>
          <div className="absolute inset-x-0 top-[80px] flex justify-center px-[50px]">
            <Ost className="s3-ost text-[78px]">
              <Words text={OST.scramble} hl={["7am"]} />
            </Ost>
          </div>
        </Scene>

        {/* ---------------- S4 · 21–25 · end card ---------------- */}
        <Scene id="s4" className="bg-[radial-gradient(circle_at_50%_35%,#fbfaf7_0%,#f5f0e6_70%,#ece3d2_100%)]">
          <div className="absolute inset-x-0 top-[500px] flex flex-col items-center px-[80px] text-center" style={{ color: B.ink }}>
            <div className={cn("s4-title text-[170px] leading-[0.98] tracking-[-0.025em]", serif)}>
              <Words text={OST.scramble} hl={["7am"]} hlColor={B.copperDeep} italic={["scramble"]} />
            </div>
            <div className="s4-line mt-[56px] h-[6px] w-[300px] origin-left rounded-full" style={{ backgroundColor: B.copper }} />
            <div className="s4-mark pop mt-[64px]">
              <Wordmark size={92} />
            </div>
            <div className="s4-cta pop mt-[60px] flex items-center gap-[16px] rounded-full px-[46px] py-[24px] text-[46px] font-bold text-white" style={{ backgroundColor: B.ink }}>
              {OST.cta} <ArrowDown size={44} strokeWidth={3} />
            </div>
          </div>
        </Scene>
      </div>
    </div>
  );
}
