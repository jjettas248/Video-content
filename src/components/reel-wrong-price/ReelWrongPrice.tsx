"use client";

import { useRef, type ReactNode } from "react";
import { ArrowDown, BatteryFull, Check, ChevronLeft, PenLine, Signal, Sparkles, Wifi, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import {
  BRAND as B,
  CLIENT_NAME,
  CLIENT_TEXT,
  CONFIDENCE,
  DRAFT_AFTER,
  DRAFT_BEFORE,
  DRAFT_PRICE_AI,
  DRAFT_PRICE_EDIT,
  FLAG,
  OST,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  SCOPE_LABEL,
  SENT_STAMP,
  VO,
} from "./script";

/*
 * Screen recording of the cHairsideAI app, full bleed at 1080x1920, with "editor" punch-ins,
 * tap indicators and karaoke captions for the voiceover. Screens push in like iOS navigation.
 *   0–3   thread: client asks the price, AI starts drafting
 *   3–12  inbox -> approval card (NEEDS YOU, flag, confidence, draft) · approve / edit / reject
 *   12–22 she taps Edit, fixes the price, taps Approve & send -> sent, approved by you
 *   22–30 title card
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

/** Voiceover caption: all words shown dim, each lights up as it is spoken. */
function Caption({ i, text, hl = [], className }: { i: number; text: string; hl?: string[]; className?: string }) {
  return (
    <div className={cn(`cap cap-${i} absolute inset-x-0 flex justify-center px-[70px]`, className)}>
      <div
        className="text-balance rounded-[34px] px-[44px] py-[24px] text-center font-ui text-[66px] font-extrabold leading-[1.12] tracking-[-0.02em] text-white shadow-[0_24px_50px_rgba(15,14,12,.28)]"
        style={{ backgroundColor: "rgba(15,14,12,0.86)" }}
      >
        {text.split(" ").map((w, k) => {
          const bare = w.replace(/[.,!?]/g, "");
          return (
            <span key={k} className="cw mr-[0.25em] inline-block last:mr-0" data-hl={hl.includes(bare) ? "1" : undefined}>
              {w}
            </span>
          );
        })}
      </div>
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

function Avatar({ size = 64, initials = "JL", tint = "oklch(0.92 0.05 60)" }: { size?: number; initials?: string; tint?: string }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full border font-ui font-semibold"
      style={{ width: size, height: size, fontSize: size * 0.36, background: tint, color: B.ink, borderColor: B.rule }}
    >
      {initials}
    </div>
  );
}

function Pill({ children, tone = "needs", className }: { children: ReactNode; tone?: "needs" | "ai" | "ok" | "neutral"; className?: string }) {
  const t = {
    needs: { bg: B.copper, fg: "#fff", br: B.copper },
    ai: { bg: B.copperSoft, fg: B.copperDeep, br: "oklch(0.7 0.1 35)" },
    ok: { bg: "oklch(0.92 0.05 145)", fg: "oklch(0.4 0.1 145)", br: "oklch(0.65 0.1 145)" },
    neutral: { bg: "#f1ede2", fg: B.ink, br: B.ruleHard },
  }[tone];
  return (
    <span
      className={cn("inline-flex items-center gap-[8px] whitespace-nowrap rounded-full border-2 px-[20px] py-[6px] text-[24px] font-bold uppercase tracking-[0.06em]", mono, className)}
      style={{ backgroundColor: t.bg, color: t.fg, borderColor: t.br }}
    >
      {children}
    </span>
  );
}

function Eyebrow({ children, className, color = B.inkLight }: { children: ReactNode; className?: string; color?: string }) {
  return (
    <div className={cn("text-[24px] font-semibold uppercase tracking-[0.08em]", mono, className)} style={{ color }}>
      {children}
    </div>
  );
}

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex h-[120px] items-end justify-between px-[70px] pb-[18px] font-ui text-[38px] font-semibold" style={{ color: B.ink }}>
      <span>9:41</span>
      <div className="absolute left-1/2 top-[26px] h-[74px] w-[250px] -translate-x-1/2 rounded-full bg-black" />
      <span className="flex items-center gap-[12px]">
        <Signal size={38} strokeWidth={2.6} />
        <Wifi size={38} strokeWidth={2.6} />
        <BatteryFull size={50} strokeWidth={2} />
      </span>
    </div>
  );
}

function HomeIndicator() {
  return <div className="absolute bottom-[22px] left-1/2 z-20 h-[12px] w-[360px] -translate-x-1/2 rounded-full" style={{ backgroundColor: B.ink }} />;
}

function Screen({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <div data-screen={name} className={cn("screen invisible absolute inset-0 overflow-hidden", className)} style={{ backgroundColor: B.appBg }}>
      {children}
    </div>
  );
}

function InBubble({ children, stamp, className }: { children: ReactNode; stamp?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-[10px]", className)}>
      <div className="max-w-[82%] rounded-[42px] rounded-bl-[12px] border px-[36px] py-[24px] font-ui text-[42px] leading-[1.32]" style={{ backgroundColor: "#f1ede2", borderColor: B.rule, color: B.ink }}>
        {children}
      </div>
      {stamp && (
        <div className="px-[14px] font-ui text-[26px]" style={{ color: B.inkLight }}>
          {stamp}
        </div>
      )}
    </div>
  );
}

/** The draft text with the price as its own span, so the edit can swap it. */
function DraftText({ editable = false }: { editable?: boolean }) {
  return (
    <>
      {DRAFT_BEFORE}{" "}
      <span className="price relative inline-block">
        <span className="p-sel absolute -inset-x-[6px] -inset-y-[2px] rounded-[8px] opacity-0" style={{ backgroundColor: "oklch(0.8 0.1 45 / .55)" }} />
        <span className={cn("relative", editable ? "p-ai" : "p-ai-static")}>{editable ? DRAFT_PRICE_AI : DRAFT_PRICE_EDIT}</span>
        {editable && (
          <span className="p-ed absolute left-0 top-0 whitespace-nowrap font-bold" style={{ color: B.copperDeep }}>
            {DRAFT_PRICE_EDIT.split("").map((c, i) => (
              <span key={i} className="ch inline-block">
                {c}
              </span>
            ))}
            <span className="caret ml-[3px] inline-block h-[1.05em] w-[5px] translate-y-[0.16em] rounded-full opacity-0" style={{ backgroundColor: B.copper }} />
          </span>
        )}
      </span>{" "}
      {DRAFT_AFTER}
    </>
  );
}

/** Pointer used in screen recordings to show a tap. */
function TapDot() {
  return (
    <div className="tapdot pointer-events-none absolute left-0 top-0 z-30 -ml-[60px] -mt-[60px] h-[120px] w-[120px] rounded-full border-[6px] border-white opacity-0 shadow-[0_0_0_10px_rgba(15,14,12,.16),0_10px_30px_rgba(0,0,0,.25)]" style={{ backgroundColor: "rgba(255,255,255,.45)" }}>
      <div className="tapring absolute inset-0 rounded-full border-[5px] border-white opacity-0" />
    </div>
  );
}

const KEY_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["-", "/", ":", ";", "(", ")", "$", "&", "@", "“"],
];

function Keyboard() {
  return (
    <div className="kb absolute inset-x-0 bottom-0 z-10 h-[740px] px-[10px] pt-[26px]" style={{ backgroundColor: "#d5d3cf" }}>
      <div className="mb-[18px] flex items-center justify-between px-[20px] font-ui text-[32px]" style={{ color: B.inkSoft }}>
        <span className="flex items-center gap-[12px]">
          <PenLine size={34} style={{ color: B.copper }} /> Editing draft
        </span>
        <span className="font-bold" style={{ color: B.copperDeep }}>
          Done
        </span>
      </div>
      {KEY_ROWS.map((row, r) => (
        <div key={r} className="mb-[22px] flex justify-center gap-[12px]">
          {row.map((k) => (
            <div key={k} data-key={k} className="key grid h-[120px] w-[94px] place-items-center rounded-[14px] bg-white font-ui text-[48px] shadow-[0_3px_0_rgba(0,0,0,.25)]" style={{ color: B.ink }}>
              {k}
            </div>
          ))}
        </div>
      ))}
      <div className="mb-[22px] flex justify-center gap-[12px]">
        <div className="grid h-[120px] w-[150px] place-items-center rounded-[14px] bg-[#adaaa4] font-ui text-[36px]">#+=</div>
        {[".", ",", "?", "!", "’"].map((k) => (
          <div key={k} className="grid h-[120px] w-[128px] place-items-center rounded-[14px] bg-white font-ui text-[48px] shadow-[0_3px_0_rgba(0,0,0,.25)]">
            {k}
          </div>
        ))}
        <div className="grid h-[120px] w-[150px] place-items-center rounded-[14px] bg-[#adaaa4] font-ui text-[40px]">⌫</div>
      </div>
      <div className="flex justify-center gap-[12px]">
        <div className="grid h-[120px] w-[150px] place-items-center rounded-[14px] bg-[#adaaa4] font-ui text-[36px]">ABC</div>
        <div className="h-[120px] w-[580px] rounded-[14px] bg-white shadow-[0_3px_0_rgba(0,0,0,.25)]" />
        <div className="grid h-[120px] w-[270px] place-items-center rounded-[14px] bg-[#adaaa4] font-ui text-[36px]">return</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function ReelWrongPrice({ autoplay = true, onReady }: { autoplay?: boolean; onReady?: (h: ReelHandle) => void }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      const ni = { immediateRender: false };

      tl.set(q(".screen"), { autoAlpha: 0 }, 0);
      tl.set(q(".cap, .ost, .s1-in, .s1-drafting, .notif, .s3-sent, .kb, .title-card, .tapdot"), { autoAlpha: 0 }, 0);
      tl.set(q(".cap .cw"), { opacity: 0.32, color: "#fff" }, 0);
      tl.set(q(".ch"), { autoAlpha: 0 }, 0);
      tl.set(q(".cam"), { scale: 1, x: 0, y: 0, transformOrigin: "50% 50%" }, 0);

      /* ---------- helpers ---------- */
      const show = (name: string, t: number) => tl.set(q(`[data-screen="${name}"]`), { autoAlpha: 1, x: 0 }, t);
      // iOS-style push: new screen slides in from the right, old one drifts left and dims.
      const push = (from: string, to: string, t: number, back = false) => {
        const a = q(`[data-screen="${from}"]`);
        const b = q(`[data-screen="${to}"]`);
        tl.fromTo(b, { autoAlpha: 1, x: back ? -320 : REEL_WIDTH }, { x: 0, duration: 0.5, ease: "power3.inOut", ...ni }, t);
        tl.fromTo(a, { x: 0 }, { x: back ? REEL_WIDTH : -320, duration: 0.5, ease: "power3.inOut", ...ni }, t);
        tl.set(a, { autoAlpha: 0 }, t + 0.5);
        if (back) tl.set(b, { zIndex: 0 }, t);
        else tl.set(b, { zIndex: 2 }, t);
      };
      const tap = (x: number, y: number, t: number) => {
        tl.set(q(".tapdot"), { x, y }, t);
        tl.fromTo(q(".tapdot"), { autoAlpha: 0, scale: 1.5 }, { autoAlpha: 1, scale: 1, duration: 0.18, ...ni }, t);
        tl.to(q(".tapdot"), { scale: 0.8, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.inOut" }, t + 0.2);
        tl.fromTo(q(".tapring"), { autoAlpha: 0.9, scale: 1 }, { autoAlpha: 0, scale: 2.1, duration: 0.45, ease: "power2.out", ...ni }, t + 0.22);
        tl.to(q(".tapdot"), { autoAlpha: 0, duration: 0.2 }, t + 0.5);
      };
      // Editor punch-in toward a point on the screen.
      const zoom = (scale: number, ox: number, oy: number, t: number, d = 0.6, ease = "power3.inOut") =>
        tl.to(q(".cam"), { scale, transformOrigin: `${ox}px ${oy}px`, duration: d, ease }, t);
      const caption = (i: number, start: number, end: number) => {
        const s = `.cap-${i}`;
        const words = q(`${s} .cw`);
        tl.fromTo(q(s), { autoAlpha: 0, y: 40, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.8)", ...ni }, start - 0.1);
        const per = (end - start - 0.3) / words.length;
        words.forEach((w, k) => {
          const hl = (w as HTMLElement).dataset.hl === "1";
          tl.to(w, { opacity: 1, color: hl ? B.copperLight : "#fff", scale: 1.08, duration: 0.12, ease: "power2.out" }, start + k * per);
          tl.to(w, { scale: 1, duration: 0.18, ease: "power2.out" }, start + k * per + 0.12);
        });
        tl.to(q(s), { autoAlpha: 0, y: -20, duration: 0.22, ease: "power2.in" }, end + 0.15);
      };
      const pulse = (s: string, t: number) =>
        tl.fromTo(q(s), { scale: 1 }, { scale: 1.1, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, t);

      VO.forEach(([, start, end], i) => caption(i, start, end));

      /* ===== 0–3 · the client asks; AI starts drafting ===== */
      show("thread", 0);
      tl.fromTo(q(".notif"), { autoAlpha: 0, y: -160 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.6)", ...ni }, 0.05);
      tl.to(q(".notif"), { autoAlpha: 0, y: -160, duration: 0.3, ease: "power2.in" }, 1.15);
      tl.fromTo(q(".s1-in"), { autoAlpha: 0, y: 50, scale: 0.85, transformOrigin: "0% 100%" }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.8)", ...ni }, 0.35);
      tl.fromTo(q(".s1-drafting"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ...ni }, 1.25);
      tl.fromTo(q(".s1-drafting .dot"), { y: 0 }, { y: -10, duration: 0.2, yoyo: true, repeat: 7, stagger: 0.1, ease: "sine.inOut", ...ni }, 1.3);
      tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.28, transformOrigin: "360px 560px", duration: 2.6, ease: "power1.inOut", ...ni }, 0.3);
      zoom(1, 540, 960, 2.85, 0.4);

      /* ===== 3–12 · inbox -> approval card ===== */
      push("thread", "inbox", 3.0);
      tl.fromTo(q(".row-jess .needs"), { scale: 1 }, { scale: 1.15, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, 3.4);
      tap(540, 760, 3.85);
      tl.to(q(".row-jess"), { backgroundColor: B.copperSoft, duration: 0.15 }, 4.05);
      push("inbox", "approval", 4.3);
      // "It drafts." punch into the draft block.
      zoom(1.12, 540, 1060, 4.8, 0.7);
      tl.fromTo(q(".draft-box"), { boxShadow: "0 0 0 0 oklch(0.55 0.14 32 / 0)" }, { boxShadow: "0 0 0 18px oklch(0.55 0.14 32 / .18)", duration: 0.35, yoyo: true, repeat: 1, ...ni }, 5.0);
      // The flag: punch in hard.
      zoom(1.06, 540, 720, 5.75, 0.6);
      tl.fromTo(q(".flag"), { scale: 1 }, { scale: 1.08, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, 6.0);
      pulse(".needs-pill", 6.45);
      tl.fromTo(q(".conf-dot"), { scale: 1 }, { scale: 1.5, duration: 0.14, yoyo: true, repeat: 1, stagger: 0.08, ...ni }, 6.6);
      zoom(1, 540, 960, 7.0, 0.55);
      // "I approve, edit, or reject." -> light up each button as it's said.
      const per = (VO[2][2] - VO[2][1] - 0.3) / VO[2][0].split(" ").length;
      [
        [".btn-approve", 1],
        [".btn-edit", 2],
        [".btn-reject", 4],
      ].forEach(([s, k]) => {
        const t = VO[2][1] + (k as number) * per;
        tl.fromTo(q(s as string), { y: 0 }, { y: -18, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, t);
        tl.fromTo(q(`${s} .ring`), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, yoyo: true, repeat: 1, repeatDelay: 0.35, ...ni }, t);
      });
      zoom(1.12, 540, 1750, 7.4, 0.5);
      zoom(1, 540, 960, 10.9, 0.5);

      /* ===== 12–22 · she edits the price, then approves ===== */
      tap(450, 1760, 12.0);
      pulse(".btn-edit", 12.2);
      tl.fromTo(q(".kb"), { autoAlpha: 1, y: 760 }, { y: 0, duration: 0.45, ease: "power3.out", ...ni }, 12.45);
      tl.fromTo(q(".draft-box"), { borderStyle: "dashed" }, { borderStyle: "solid", duration: 0.01, ...ni }, 12.5);
      tl.fromTo(q(".editing-tag"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ...ni }, 12.5);
      zoom(1.08, 540, 1000, 12.7, 0.7);
      // Select the AI's price...
      tap(790, 915, 13.4);
      tl.fromTo(q(".p-sel"), { autoAlpha: 0, scaleX: 0.4 }, { autoAlpha: 1, scaleX: 1, duration: 0.2, ...ni }, 13.65);
      // ...and type hers.
      tl.to(q(".p-ai"), { autoAlpha: 0, duration: 0.06 }, 14.15);
      tl.to(q(".p-sel"), { autoAlpha: 0, duration: 0.1 }, 14.15);
      tl.set(q(".caret"), { autoAlpha: 1 }, 14.15);
      const typed = DRAFT_PRICE_EDIT.split("");
      typed.forEach((c, i) => {
        const t = 14.25 + i * 0.28;
        tl.fromTo(q(".ch")[i], { autoAlpha: 0, y: 12, scale: 1.4 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.16, ...ni }, t);
        const key = q(`.key[data-key="${c}"]`);
        if (key.length) tl.fromTo(key, { backgroundColor: "#ffffff", scale: 1 }, { backgroundColor: "#c9c6c0", scale: 1.15, duration: 0.08, yoyo: true, repeat: 1, ...ni }, t - 0.04);
      });
      tl.fromTo(q(".caret"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.01, repeat: 5, yoyo: true, repeatDelay: 0.22, ...ni }, 15.4);
      tl.set(q(".caret"), { autoAlpha: 0 }, 16.3);
      zoom(1, 540, 960, 16.1, 0.55);
      tl.to(q(".kb"), { y: 760, duration: 0.4, ease: "power3.in" }, 16.2);
      tl.set(q(".kb"), { autoAlpha: 0 }, 16.6);
      tl.to(q(".editing-tag"), { autoAlpha: 0, duration: 0.2 }, 16.2);
      tl.to(q(".draft-box"), { borderStyle: "dashed", duration: 0.01 }, 16.3);
      tl.fromTo(q(".edited-tag"), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.25, ...ni }, 16.35);
      // Approve & send.
      tap(800, 1760, 16.75);
      tl.fromTo(q(".btn-approve"), { backgroundColor: "#0F0E0C" }, { backgroundColor: "#3d6a44", duration: 0.2, ...ni }, 17.0);
      tl.fromTo(q(".btn-approve .lbl-a"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1, ...ni }, 17.0);
      tl.fromTo(q(".btn-approve .lbl-b"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25, ...ni }, 17.05);
      push("approval", "thread", 17.55, true);
      tl.set(q(".s1-drafting"), { autoAlpha: 0 }, 17.5);
      tl.fromTo(q(".s3-sent"), { autoAlpha: 0, y: 60, scale: 0.85, transformOrigin: "100% 100%" }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.7)", ...ni }, 18.0);
      // On-screen claim.
      tl.fromTo(q(".ost"), { autoAlpha: 0, y: 40, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, 18.7);
      tl.fromTo(q(".ost .w"), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.26, stagger: 0.13, ...ni }, 18.78);
      tl.fromTo(q(".cam"), { scale: 1 }, { scale: 1.07, transformOrigin: "540px 900px", duration: 3.2, ease: "none", ...ni }, 18.8);
      pulse(".ost", 20.6);

      /* ===== 22–30 · title card ===== */
      tl.fromTo(q(".title-card"), { autoAlpha: 0, scale: 1.08, filter: "blur(14px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.5, ...ni }, 21.9);
      tl.set(q(".title-card"), { filter: "none" }, 22.45);
      tl.set(q(".cam"), { scale: 1 }, 22.45);
      tl.fromTo(q(".t-icon"), { autoAlpha: 0, scale: 0.5, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", ...ni }, 22.2);
      tl.fromTo(q(".t-title .w"), { autoAlpha: 0, y: 70, filter: "blur(12px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.12, ...ni }, 22.5);
      tl.set(q(".t-title .w"), { filter: "none" }, 23.4);
      tl.fromTo(q(".t-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "power3.inOut", ...ni }, 23.3);
      tl.fromTo(q(".t-mark"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5, ...ni }, 23.7);
      tl.fromTo(q(".t-cta"), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", ...ni }, 24.2);
      tl.fromTo(q(".t-cta svg"), { y: -6 }, { y: 10, duration: 0.35, yoyo: true, repeat: 13, ease: "sine.inOut", ...ni }, 24.6);
      tl.fromTo(q(".t-inner"), { scale: 1 }, { scale: 1.05, duration: 7.5, ease: "none", ...ni }, 22.4);
      tl.fromTo(q(".t-rays"), { rotation: 0 }, { rotation: 30, duration: 8.2, ease: "none", ...ni }, 21.8);
      tl.fromTo(q(".t-mini"), { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.2, ...ni }, 25.0);
      tl.to(q(".t-mini"), { y: -16, duration: 1.4, yoyo: true, repeat: 3, ease: "sine.inOut", stagger: 0.3 }, 25.7);
      pulse(".t-cta", 27.6);
      tl.to({}, { duration: 0.01 }, REEL_DURATION - 0.01);

      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative overflow-hidden font-ui" style={{ width: REEL_WIDTH, height: REEL_HEIGHT, backgroundColor: B.appBg, color: B.ink }}>
      <div className="cam absolute inset-0">
        {/* ---------------- Thread ---------------- */}
        <Screen name="thread">
          <StatusBar />
          <div className="absolute inset-x-0 top-[130px] flex items-center gap-[22px] border-b px-[36px] pb-[28px]" style={{ borderColor: B.rule }}>
            <ChevronLeft size={58} />
            <Avatar size={100} />
            <div className="min-w-0 flex-1">
              <div className="text-[44px] font-bold">{CLIENT_NAME}</div>
              <div className="mt-[2px] flex items-center gap-[12px] text-[28px]" style={{ color: B.inkSoft }}>
                <span className="h-[14px] w-[14px] rounded-full" style={{ backgroundColor: B.copper }} />
                {SCOPE_LABEL}
              </div>
            </div>
          </div>
          <div className="absolute inset-x-[40px] top-[340px] flex flex-col gap-[30px]">
            <div className={cn("self-center text-[24px] font-semibold tracking-[0.08em]", mono)} style={{ color: B.inkLight }}>
              TODAY 9:41 AM
            </div>
            <InBubble className="s1-in" stamp="9:41 AM">
              {CLIENT_TEXT}
            </InBubble>
            <div className="s1-drafting flex items-center gap-[16px] self-end rounded-full border-2 border-dashed px-[30px] py-[16px] text-[30px] font-semibold" style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.copperDeep }}>
              <Sparkles size={34} /> AI is drafting
              <span className="flex gap-[8px]">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="dot block h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
                ))}
              </span>
            </div>
            <div className="s3-sent flex flex-col items-end gap-[10px]">
              <div className="max-w-[86%] rounded-[42px] rounded-br-[12px] border-[3px] border-dashed px-[36px] py-[24px] text-[42px] leading-[1.32]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper }}>
                <div className={cn("mb-[8px] text-[22px] font-bold tracking-[0.06em]", mono)} style={{ color: B.copperDeep }}>
                  AI · SENT AS YOU
                </div>
                {DRAFT_BEFORE} <b style={{ color: B.copperDeep }}>{DRAFT_PRICE_EDIT}</b> {DRAFT_AFTER}
              </div>
              <div className="flex items-center gap-[10px] px-[14px] text-[26px] font-semibold" style={{ color: B.forest }}>
                <Check size={30} strokeWidth={3} /> 9:43 · {SENT_STAMP}
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-[70px] flex items-center gap-[20px] border-t px-[36px] pt-[26px]" style={{ borderColor: B.rule }}>
            <div className="flex h-[96px] flex-1 items-center rounded-full border-2 bg-white px-[36px] text-[34px]" style={{ borderColor: B.ruleHard, color: B.inkLight }}>
              type to override AI…
            </div>
          </div>
          <HomeIndicator />
          {/* Push notification */}
          <div className="notif absolute inset-x-[30px] top-[130px] z-30 flex gap-[24px] rounded-[48px] p-[30px] shadow-[0_20px_50px_rgba(0,0,0,.18)]" style={{ backgroundColor: "rgba(255,255,255,0.96)" }}>
            <AppIcon size={86} />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between text-[30px]" style={{ color: "rgba(0,0,0,.6)" }}>
                <b className="text-black">cHairside</b>
                <span>now</span>
              </div>
              <div className="text-[34px] font-semibold text-black">{CLIENT_NAME} · new message</div>
              <div className="text-[32px] leading-[1.3]" style={{ color: "rgba(0,0,0,.75)" }}>
                “{CLIENT_TEXT}”
              </div>
            </div>
          </div>
        </Screen>

        {/* ---------------- Inbox ---------------- */}
        <Screen name="inbox">
          <StatusBar />
          <div className="absolute inset-x-0 top-[150px] px-[48px]">
            <div className={cn("text-[96px] leading-none tracking-[-0.02em]", serif)}>Inbox</div>
            <div className="mt-[14px] text-[30px]" style={{ color: B.inkSoft }}>
              3 threads · 1 needs you
            </div>
            <div className="mt-[34px] flex gap-[14px]">
              {[
                ["All", 3, false],
                ["Needs you", 1, true],
                ["AI handling", 1, false],
              ].map(([l, n, a]) => (
                <div key={l as string} className="flex items-center gap-[12px] rounded-full border-2 px-[26px] py-[12px] text-[30px] font-semibold" style={{ backgroundColor: a ? B.ink : "transparent", color: a ? "#fff" : B.ink, borderColor: a ? B.ink : B.ruleHard }}>
                  {l} <span className="opacity-60">{n as number}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-x-0 top-[600px] border-t" style={{ borderColor: B.rule }}>
            {[
              { n: CLIENT_NAME, i: "JL", t: "now", last: `“${CLIENT_TEXT}”`, tag: <Pill className="needs">NEEDS YOU</Pill>, cls: "row-jess", warm: true },
              { n: "Mia R.", i: "MR", t: "18m", last: "“friday at 4 if you have it!”", tag: <Pill tone="ok">AI · booked</Pill>, tint: "oklch(0.9 0.05 145)" },
              { n: "Sara K.", i: "SK", t: "1h", last: "“see you thursday!! 🤎”", tag: <Pill tone="neutral">Done</Pill>, tint: "oklch(0.9 0.04 240)" },
            ].map((r) => (
              <div key={r.n} className={cn("flex gap-[26px] border-b px-[44px] py-[38px]", r.cls)} style={{ borderColor: B.rule, backgroundColor: r.warm ? B.copperTint : "transparent" }}>
                <Avatar size={104} initials={r.i} tint={r.tint} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[40px] font-bold">{r.n}</span>
                    <span className="text-[28px]" style={{ color: B.inkLight }}>
                      {r.t}
                    </span>
                  </div>
                  <div className="mt-[4px] truncate text-[32px]" style={{ color: B.inkSoft }}>
                    {r.last}
                  </div>
                  <div className="mt-[14px]">{r.tag}</div>
                </div>
              </div>
            ))}
          </div>
          <HomeIndicator />
        </Screen>

        {/* ---------------- Approval card ---------------- */}
        <Screen name="approval">
          <StatusBar />
          <div className="absolute inset-x-0 top-[130px] flex items-center gap-[20px] border-b px-[36px] pb-[26px]" style={{ borderColor: B.rule }}>
            <ChevronLeft size={58} />
            <div className="min-w-0 flex-1">
              <Eyebrow>Approval · 1 of 1</Eyebrow>
              <div className={cn("mt-[2px] text-[60px] leading-tight", serif)}>{CLIENT_NAME}</div>
            </div>
            <Pill className="needs-pill">NEEDS YOU</Pill>
          </div>
          <div className="absolute inset-x-[48px] top-[350px] flex flex-col gap-[30px]">
            <div className="flex items-center gap-[24px]">
              <Avatar size={96} />
              <div>
                <Eyebrow>Since 2024 · 6 visits · cut + gloss</Eyebrow>
                <div className="mt-[6px] text-[30px]" style={{ color: B.inkSoft }}>
                  Hair: past shoulders · last color 2023
                </div>
              </div>
            </div>
            <div>
              <Eyebrow>What she said · just now</Eyebrow>
              <div className="mt-[12px] rounded-[16px] rounded-r-[36px] rounded-b-[36px] border-l-[7px] px-[34px] py-[26px] text-[40px] leading-[1.35]" style={{ backgroundColor: B.surfaceWarm, borderColor: B.copper }}>
                “{CLIENT_TEXT}”
              </div>
            </div>
            <div className="flag flex items-center gap-[20px] rounded-[30px] border-[3px] px-[30px] py-[24px] text-[40px] font-bold leading-[1.2]" style={{ backgroundColor: B.copperTint, borderColor: B.copper, color: B.copperDeep }}>
              <span className="grid h-[64px] w-[64px] shrink-0 place-items-center rounded-full text-[38px] text-white" style={{ backgroundColor: B.copper }}>
                !
              </span>
              {FLAG}
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Eyebrow color={B.copperDeep}>Draft · AI wrote this in your voice</Eyebrow>
                <div className="flex items-center gap-[10px]">
                  {CONFIDENCE.map((on, i) => (
                    <span key={i} className="conf-dot h-[20px] w-[20px] rounded-full" style={{ backgroundColor: on ? B.copper : B.ruleHard }} />
                  ))}
                </div>
              </div>
              <div className="draft-box relative mt-[14px] rounded-[36px] rounded-bl-[12px] border-[3px] border-dashed px-[34px] py-[28px] text-[42px] leading-[1.38]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper }}>
                <DraftText editable />
                <span className={cn("editing-tag absolute -top-[22px] right-[30px] rounded-full px-[18px] py-[4px] text-[22px] font-bold tracking-[0.06em] text-white opacity-0", mono)} style={{ backgroundColor: B.ink }}>
                  EDITING
                </span>
                <span className={cn("edited-tag absolute -top-[22px] right-[30px] rounded-full px-[18px] py-[4px] text-[22px] font-bold tracking-[0.06em] text-white opacity-0", mono)} style={{ backgroundColor: B.copperDeep }}>
                  EDITED BY YOU
                </span>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-[70px] flex gap-[18px] border-t px-[40px] pt-[30px]" style={{ borderColor: B.rule }}>
            <div className="btn-reject relative grid h-[130px] w-[230px] place-items-center rounded-[30px] border-[3px] text-[36px] font-bold" style={{ borderColor: B.ruleHard }}>
              <span className="flex items-center gap-[10px]">
                <X size={36} strokeWidth={3} /> Reject
              </span>
              <span className="ring absolute -inset-[8px] rounded-[36px] border-[5px] opacity-0" style={{ borderColor: B.copper }} />
            </div>
            <div className="btn-edit relative grid h-[130px] w-[230px] place-items-center rounded-[30px] border-[3px] text-[36px] font-bold" style={{ borderColor: B.ruleHard }}>
              <span className="flex items-center gap-[10px]">
                <PenLine size={34} /> Edit
              </span>
              <span className="ring absolute -inset-[8px] rounded-[36px] border-[5px] opacity-0" style={{ borderColor: B.copper }} />
            </div>
            <div className="btn-approve relative grid h-[130px] flex-1 place-items-center rounded-[30px] text-[38px] font-bold text-white" style={{ backgroundColor: B.ink }}>
              <span className="lbl-a col-start-1 row-start-1">Approve & send →</span>
              <span className="lbl-b col-start-1 row-start-1 flex items-center gap-[12px] opacity-0">
                <Check size={42} strokeWidth={3} /> Sent
              </span>
              <span className="ring absolute -inset-[8px] rounded-[36px] border-[5px] opacity-0" style={{ borderColor: B.copper }} />
            </div>
          </div>
          <Keyboard />
          <HomeIndicator />
        </Screen>

        <TapDot />
      </div>

      {/* ---------------- Captions (voiceover) + on-screen text, above the camera ---------------- */}
      <Caption i={0} text={VO[0][0]} hl={["wrong", "price"]} className="top-[1180px]" />
      <Caption i={1} text={VO[1][0]} hl={["drafts"]} className="top-[1300px]" />
      <Caption i={2} text={VO[2][0]} hl={["approve", "edit", "reject"]} className="top-[1330px]" />

      <div className="ost absolute inset-x-0 top-[1180px] flex justify-center px-[60px]">
        <div className={cn("max-w-[960px] text-balance rounded-[40px] px-[50px] py-[34px] text-center text-[78px] leading-[1.04] tracking-[-0.02em] text-white shadow-[0_30px_60px_rgba(15,14,12,.3)]", serif)} style={{ backgroundColor: B.ink }}>
          <Words text={OST.claim} hl={["Nothing", "I", "say", "so."]} italic={["until", "I", "say", "so"]} />
        </div>
      </div>

      {/* ---------------- Title card ---------------- */}
      <div className="title-card absolute inset-0 overflow-hidden" style={{ background: "radial-gradient(circle at 50% 38%, #fbfaf7 0%, #f5f0e6 65%, #ece3d2 100%)" }}>
        <div className="t-rays absolute -left-[460px] -top-[300px] h-[2000px] w-[2000px] bg-[repeating-conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,.6)_0_6deg,transparent_6deg_16deg)] [mask-image:radial-gradient(circle,black_8%,transparent_60%)]" />
        <div className="t-inner absolute inset-0">
          <div className="absolute inset-x-0 top-[360px] flex flex-col items-center px-[80px] text-center" style={{ color: B.ink }}>
            <div className="t-icon">
              <AppIcon size={150} />
            </div>
            <div className={cn("t-title mt-[70px] text-[170px] leading-[0.98] tracking-[-0.03em]", serif)}>
              <Words text={OST.title} hl={["stylist."]} hlColor={B.copperDeep} italic={["stylist"]} />
            </div>
            <div className="t-line mt-[56px] h-[6px] w-[300px] origin-left rounded-full" style={{ backgroundColor: B.copper }} />
            <div className="t-mark mt-[64px]">
              <Wordmark size={92} />
            </div>
            <div className="t-cta mt-[64px] flex items-center gap-[16px] rounded-full px-[50px] py-[26px] text-[50px] font-bold text-white" style={{ backgroundColor: B.ink }}>
              {OST.cta} <ArrowDown size={46} strokeWidth={3} />
            </div>
          </div>
          <div className="absolute inset-x-0 top-[1600px] flex justify-center gap-[24px]">
            <span className="t-mini">
              <Pill>NEEDS YOU</Pill>
            </span>
            <span className="t-mini">
              <Pill tone="ai">DRAFT · YOUR VOICE</Pill>
            </span>
            <span className="t-mini">
              <Pill tone="ok">APPROVED BY YOU</Pill>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
