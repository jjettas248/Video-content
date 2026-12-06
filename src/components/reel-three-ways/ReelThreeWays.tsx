"use client";

import { useRef, type ReactNode } from "react";
import { BellRing, Check, MessageCircleMore, Moon, Smartphone, Sun } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ReelHandle } from "@/components/reel/Reel";
import {
  AUTO_IN,
  AUTO_REPLY,
  BEATS,
  BRAND as B,
  CAPTION_COST,
  CAPTION_PRO,
  CAPTIONS,
  OPTIONS,
  OST,
  REEL_DURATION,
  REEL_HEIGHT,
  REEL_WIDTH,
  SHOW_AUTOPILOT_LABEL,
  SHOW_WORDMARK,
  TRICKY_CLIENT,
  TRICKY_RULE,
  TRICKY_TEXT,
} from "./script";

/*
 * Script 7, two modes on one timeline:
 *  - "overlay": graphics only (option cards + karaoke captions) on a transparent background,
 *               for laying over the talking-head footage. Cards sit in the top third and
 *               captions in the lower third so the face stays clear.
 *  - "full":    the same graphics on warm paper, with an illustration per option in the middle.
 * The three option cards are one component at one size and colour: a fair comparison.
 */
export type ReelMode = "full" | "overlay";

const serif = "font-serif";
const mono = "font-brandmono";
const PRO = "oklch(0.83 0.13 145)";
const COST = "oklch(0.80 0.11 45)";
const ICONS = [Moon, Smartphone, MessageCircleMore];

const bare = (w: string) => w.replace(/[^a-z0-9’']/gi, "").toLowerCase();

/** Time a spoken word starts, searched inside one beat. */
function wordAt(beat: keyof typeof BEATS, word: string, nth = 0) {
  const [a, b] = BEATS[beat];
  const hits = CAPTIONS.flatMap((c) => c.words).filter((w) => w.start >= a && w.start < b && bare(w.text) === word.toLowerCase());
  return hits[nth]?.start ?? a;
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function Words({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className={cn("w mr-[0.24em] inline-block last:mr-0", className)}>
          {w}
        </span>
      ))}
    </>
  );
}

/** One option card. All three use this, at the same size, so none outweighs the others. */
function OptionCard({ i, compact, className }: { i: number; compact?: boolean; className?: string }) {
  const o = OPTIONS[i];
  const Icon = ICONS[i];
  if (compact)
    return (
      <div
        className={cn("tile flex h-[440px] w-[312px] flex-col rounded-[40px] border p-[30px] font-ui shadow-[0_30px_60px_rgba(15,14,12,.22)]", className)}
        style={{ backgroundColor: "#fff", borderColor: B.rule, color: B.ink }}
      >
        <div className="flex items-center justify-between">
          <div className={cn("grid h-[92px] w-[92px] place-items-center rounded-full text-[60px] leading-none text-white", serif)} style={{ backgroundColor: B.ink }}>
            {o.num}
          </div>
          <Icon size={44} strokeWidth={2.2} color={B.copper} />
        </div>
        <div className={cn("mt-[26px] text-[62px] leading-[0.98] tracking-[-0.02em]", serif)}>{o.name}</div>
        <div className="mt-auto border-t pt-[20px] text-[33px] font-semibold leading-[1.2]" style={{ borderColor: B.ruleHard }}>
          <CostText text={o.cost} />
        </div>
      </div>
    );
  return (
    <div
      className={cn("opt flex w-[940px] items-start gap-[40px] rounded-[52px] border px-[48px] py-[44px] font-ui shadow-[0_40px_80px_rgba(15,14,12,.24)]", className)}
      style={{ backgroundColor: "#fff", borderColor: B.rule, color: B.ink }}
    >
      <div className={cn("num grid h-[168px] w-[168px] shrink-0 place-items-center rounded-full text-[112px] leading-none text-white", serif)} style={{ backgroundColor: B.ink }}>
        {o.num}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-4">
          <div className={cn("name text-[108px] leading-[0.95] tracking-[-0.025em]", serif)}>
            <Words text={o.name} />
          </div>
          <Icon className="ic mt-[14px] shrink-0" size={58} strokeWidth={2.2} color={B.copper} />
        </div>
        <div className="relative mt-[26px] h-[4px] w-full rounded-full" style={{ backgroundColor: B.rule }}>
          <div className="bar absolute inset-0 origin-left rounded-full" style={{ backgroundColor: B.copper }} />
        </div>
        <div className="cost mt-[24px] text-[54px] font-semibold leading-[1.15] tracking-[-0.01em]">
          <CostText text={o.cost} />
        </div>
      </div>
    </div>
  );
}

/** "Cost:" in copper-deep, the rest in ink. Text stays verbatim. */
function CostText({ text }: { text: string }) {
  const [label, ...rest] = text.split(" ");
  return (
    <>
      <span style={{ color: B.copperDeep }}>{label}</span> {rest.join(" ")}
    </>
  );
}

function Pill({ children, className, dark = true }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      className={cn("rounded-[34px] px-[44px] py-[24px] text-center font-ui text-[66px] font-extrabold leading-[1.1] tracking-[-0.02em] shadow-[0_20px_40px_rgba(15,14,12,.18)]", className)}
      style={dark ? { backgroundColor: "rgba(15,14,12,0.78)", color: "#fff" } : { backgroundColor: "#fff", color: B.ink }}
    >
      {children}
    </div>
  );
}

function Wordmark({ size = 60, light }: { size?: number; light?: boolean }) {
  return (
    <div className={cn("flex items-baseline leading-none", serif)} style={{ color: light ? "#fff" : B.ink }}>
      <span className="italic" style={{ fontSize: size * 1.18 }}>
        c
      </span>
      <span style={{ fontSize: size, margin: `0 ${size * 0.03}px`, color: light ? B.copperLight : B.copperDeep }}>HAIR</span>
      <span className="italic" style={{ fontSize: size }}>
        side
      </span>
      <span className={cn(mono, "font-bold")} style={{ fontSize: size * 0.2, marginLeft: size * 0.16, letterSpacing: size * 0.012, color: light ? "rgba(255,255,255,.7)" : B.inkLight }}>
        AI
      </span>
    </div>
  );
}

function Bubble({ children, stamp, out, className }: { children: ReactNode; stamp?: string; out?: boolean; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-[6px]", out ? "items-end" : "items-start", className)}>
      <div
        className={cn("max-w-[560px] rounded-[30px] px-[26px] py-[14px] font-ui text-[32px] font-medium leading-[1.3]", out ? "rounded-br-[8px] text-white" : "rounded-bl-[8px]")}
        style={out ? { backgroundColor: B.ink } : { backgroundColor: B.smsIncoming, color: B.ink }}
      >
        {children}
      </div>
      {stamp && (
        <div className="px-2 font-ui text-[20px] font-medium" style={{ color: B.inkLight }}>
          {stamp}
        </div>
      )}
    </div>
  );
}

function Avatar({ letter, hue = 60, size = 60 }: { letter: string; hue?: number; size?: number }) {
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-ui font-bold" style={{ width: size, height: size, fontSize: size * 0.42, background: `oklch(0.9 0.05 ${hue})`, color: B.ink }}>
      {letter}
    </div>
  );
}

/** Illustration frame for the full version: same box for every option. */
function Stage({ children, className, style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={cn("stage absolute left-[70px] top-[680px] h-[640px] w-[940px] overflow-hidden rounded-[56px] shadow-[0_40px_80px_rgba(15,14,12,.18)]", className)} style={style}>
      {children}
    </div>
  );
}

/* ---------- full-mode illustrations, one per option ---------- */

function IllIgnore() {
  return (
    <Stage className="ill ill-0" style={{ background: "linear-gradient(180deg,#1e1714 0%,#120d0b 100%)" }}>
      <div className="dawn absolute inset-0 opacity-0" style={{ background: `linear-gradient(180deg, ${B.warm} 0%, oklch(0.86 0.07 60) 100%)` }} />
      <div className="moon absolute left-[90px] top-[150px] h-[110px] w-[110px] rounded-full bg-[#f5f0e6] shadow-[0_0_80px_24px_rgba(245,240,230,.2)]" />
      <div className="sun absolute left-[80px] top-[140px] opacity-0">
        <Sun size={130} color={B.copper} strokeWidth={2} />
      </div>
      <div className="dnd absolute left-[50px] top-[56px] flex items-center gap-[14px] rounded-full px-[28px] py-[14px] font-ui text-[30px] font-semibold text-white" style={{ backgroundColor: "rgba(255,255,255,.12)" }}>
        <Moon size={30} fill="#fff" /> Do Not Disturb
      </div>
      {/* nightstand + phone face down */}
      <div className="absolute bottom-0 left-0 h-[150px] w-full" style={{ backgroundColor: "#2a1d18" }} />
      <div className="phone-down absolute bottom-[150px] left-[330px] h-[44px] w-[300px] rounded-[20px] bg-gradient-to-b from-[#4a3a33] to-[#1a1411] ring-[3px] ring-[#5a463d]" />
      <div className="absolute bottom-[210px] left-[300px] font-serif text-[60px] italic text-white/60">
        <span className="z1 inline-block">z</span>
        <span className="z2 ml-2 inline-block text-[44px]">z</span>
      </div>
      {/* texts piling up, unanswered */}
      <div className="absolute right-[50px] top-[60px] flex w-[440px] flex-col items-end gap-[14px]">
        {[
          ["u up?", "11:14 PM"],
          ["any openings tmrw??", "11:52 PM"],
          ["hellooo", "12:30 AM"],
        ].map(([t, s], i) => (
          <Bubble key={i} className="pile" stamp={s}>
            {t}
          </Bubble>
        ))}
      </div>
      <div className="clock absolute left-[80px] top-[300px] grid h-[150px] w-[150px] place-items-center rounded-full border-[8px] border-[#f5f0e6] bg-white/10">
        <div className="hr absolute bottom-1/2 left-1/2 -ml-[5px] h-[40px] w-[10px] origin-bottom rounded-full bg-[#f5f0e6]" />
        <div className="min absolute bottom-1/2 left-1/2 -ml-[3px] h-[58px] w-[6px] origin-bottom rounded-full" style={{ backgroundColor: B.copperLight }} />
        <div className="h-[16px] w-[16px] rounded-full bg-[#f5f0e6]" />
      </div>
    </Stage>
  );
}

function MiniPhone({ children, className, caseColor }: { children: ReactNode; className?: string; caseColor: string }) {
  return (
    <div className={cn("absolute h-[520px] w-[270px] rounded-[48px] p-[10px] shadow-[0_30px_60px_rgba(0,0,0,.3)]", className)} style={{ backgroundColor: caseColor }}>
      <div className="relative h-full w-full overflow-hidden rounded-[40px]">{children}</div>
    </div>
  );
}

function IllWorkPhone() {
  return (
    <Stage className="ill ill-1" style={{ background: `linear-gradient(180deg, ${B.warm} 0%, oklch(0.9 0.04 50) 100%)` }}>
      <MiniPhone className="personal left-[90px] top-[60px]" caseColor="#2c2622">
        <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, oklch(0.78 0.08 145) 0%, oklch(0.55 0.09 160) 100%)" }} />
        <div className="absolute inset-x-0 top-[60px] text-center font-ui text-[78px] font-extralight text-white">9:41</div>
        <div className="clean absolute left-1/2 top-[260px] grid h-[120px] w-[120px] -translate-x-1/2 place-items-center rounded-full bg-white/90">
          <Check size={70} strokeWidth={3} color={B.forest} />
        </div>
      </MiniPhone>
      <div className="absolute left-[90px] top-[590px] w-[270px] text-center font-brandmono text-[22px] font-bold tracking-[0.08em]" style={{ color: B.inkSoft }}>
        PERSONAL
      </div>
      <MiniPhone className="work left-[470px] top-[40px] h-[560px] w-[400px]" caseColor={B.copperDeep}>
        <div className="absolute inset-0" style={{ backgroundColor: B.appBg }} />
        <div className="absolute inset-x-[18px] top-[40px] flex flex-col gap-[12px]">
          {[
            ["u free sat?", "Yes! 10 or 1?"],
            ["how much for a gloss", "$65 🤎"],
            ["running 10 min late", "No worries!"],
          ].map(([a, b], i) => (
            <div key={i} className="flex flex-col gap-[8px]">
              <div className={`win win-${i} self-start rounded-[22px] rounded-bl-[6px] px-[18px] py-[10px] font-ui text-[24px] font-medium`} style={{ backgroundColor: B.smsIncoming, color: B.ink }}>
                {a}
              </div>
              <div className={`wout wout-${i} self-end rounded-[22px] rounded-br-[6px] px-[18px] py-[10px] font-ui text-[24px] font-medium text-white`} style={{ backgroundColor: B.ink }}>
                {b}
              </div>
            </div>
          ))}
        </div>
        <div className="thumb absolute -bottom-[60px] right-[40px] h-[180px] w-[110px] rounded-t-[60px]" style={{ backgroundColor: "oklch(0.78 0.06 55)" }} />
      </MiniPhone>
      <div className="absolute left-[470px] top-[608px] w-[400px] text-center font-brandmono text-[22px] font-bold tracking-[0.08em]" style={{ color: B.copperDeep }}>
        WORK · 11:08 PM
      </div>
    </Stage>
  );
}

function IllLetItAnswer() {
  return (
    <Stage className="ill ill-2" style={{ backgroundColor: B.appBg, border: `2px solid ${B.rule}` }}>
      <div className="absolute inset-x-0 top-0 flex items-center gap-[16px] border-b px-[36px] py-[24px] font-ui" style={{ borderColor: B.rule, color: B.ink }}>
        <Avatar letter="M" size={64} />
        <div className="flex-1">
          <div className="text-[32px] font-bold">Maya</div>
          {SHOW_AUTOPILOT_LABEL && (
            <div className="flex items-center gap-[10px] text-[22px]" style={{ color: B.inkSoft }}>
              <span className="h-[12px] w-[12px] rounded-full" style={{ backgroundColor: B.copper }} />
              autopilot ON · in your tone
            </div>
          )}
        </div>
      </div>
      <div className="absolute inset-x-[36px] top-[124px] flex flex-col gap-[14px]">
        <Bubble className="a-in">
          {AUTO_IN}
        </Bubble>
        <div className="a-out flex flex-col items-end gap-[6px]">
          <div className="max-w-[640px] rounded-[30px] rounded-br-[8px] border-[3px] border-dashed px-[24px] py-[12px] font-ui text-[29px] font-medium leading-[1.3]" style={{ backgroundColor: B.copperSoft, borderColor: B.copper, color: B.ink }}>
            <div className={cn(mono, "mb-[4px] text-[18px] font-bold tracking-[0.06em]")} style={{ color: B.copperDeep }}>
              AI · SENT AS YOU
            </div>
            {AUTO_REPLY}
          </div>
          <div className="flex items-center gap-2 px-2 font-ui text-[20px] font-semibold" style={{ color: B.inkSoft }}>
            <Check size={20} strokeWidth={3} /> 10:58 PM · sent
          </div>
        </div>
      </div>
      {/* the tricky one waits for her */}
      <div className="ask absolute inset-x-[24px] bottom-[20px] rounded-[36px] border bg-white px-[28px] py-[22px] font-ui shadow-[0_30px_60px_rgba(15,14,12,.22)]" style={{ borderColor: B.rule, color: B.ink }}>
        <div className="flex items-center justify-between">
          <div className={cn("badge flex items-center gap-[10px] rounded-full px-[22px] py-[8px] text-[22px] font-bold tracking-[0.08em]", mono)} style={{ backgroundColor: B.copperTint, color: B.copperDeep, border: `2px solid ${B.copper}` }}>
            <BellRing size={22} /> NEEDS YOU
          </div>
          <div className="text-[22px]" style={{ color: B.inkSoft }}>
            {TRICKY_RULE}
          </div>
        </div>
        <div className="mt-[14px] flex items-center gap-[14px]">
          <Avatar letter={TRICKY_CLIENT[0]} hue={20} size={48} />
          <div className="rounded-[22px] rounded-tl-[6px] px-[20px] py-[10px] text-[28px] font-medium" style={{ backgroundColor: B.smsIncoming }}>
            {TRICKY_TEXT}
          </div>
        </div>
        <div className="mt-[12px] flex items-center gap-[14px] rounded-[20px] border-[3px] border-dashed px-[20px] py-[12px]" style={{ backgroundColor: B.copperTint, borderColor: B.copper }}>
          <div className={cn("text-[18px] font-bold tracking-[0.06em]", mono)} style={{ color: B.copperDeep }}>
            DRAFT HELD · NOT SENT
          </div>
          <div className="flex flex-1 flex-col gap-[8px]">
            <span className="h-[10px] w-full rounded-full" style={{ backgroundColor: B.copperSoft }} />
            <span className="h-[10px] w-[70%] rounded-full" style={{ backgroundColor: B.copperSoft }} />
          </div>
        </div>
      </div>
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* The reel                                                            */
/* ------------------------------------------------------------------ */

export function ReelThreeWays({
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
      const q = (s: string) => {
        const r = sel(s);
        return r.length ? r : sel(".void");
      };
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      const ni = { immediateRender: false };

      tl.set(q(".hook, .hook-slot, .opt, .ill, .tile, .cta, .mark, .cap, .pile, .ask, .a-in, .a-out, .win, .wout, .sun, .clean"), { autoAlpha: 0 }, 0);

      const pop = (s: string, t: number, stagger = 0.12) =>
        tl.fromTo(q(s), { autoAlpha: 0, scale: 0.6, y: 40 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(2)", stagger, ...ni }, t);
      const buzz = (s: string, t: number, n = 7) => {
        tl.fromTo(q(s), { x: -7, rotation: -1 }, { x: 7, rotation: 1, duration: 0.045, repeat: n, yoyo: true, ease: "none", ...ni }, t);
        tl.to(q(s), { x: 0, rotation: 0, duration: 0.05 }, t + 0.045 * (n + 1));
      };

      /* ===== Hook 0–3 ===== */
      tl.fromTo(q(".hook"), { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ...ni }, 0.1);
      tl.fromTo(q(".hook .w"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.09, ...ni }, 0.15);
      pop(".hook-slot", 0.7, 0.14);
      tl.fromTo(q(".hook-slot"), { scale: 1 }, { scale: 1.08, duration: 0.14, yoyo: true, repeat: 1, stagger: 0.16, ease: "sine.inOut", ...ni }, 1.8);
      tl.to(q(".hook, .hook-slot"), { autoAlpha: 0, y: -40, duration: 0.25, ease: "power2.in", stagger: 0.03 }, 2.78);

      /* ===== Options 3–12, 12–22, 22–32: identical card choreography ===== */
      (["one", "two", "three"] as const).forEach((beat, i) => {
        const [a, b] = BEATS[beat];
        const card = `.opt-${i}`;
        const costAt = wordAt(beat, "cost");
        tl.fromTo(q(card), { autoAlpha: 0, y: -80, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)", ...ni }, a + 0.02);
        tl.fromTo(q(`${card} .num`), { scale: 0.4, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.2)", ...ni }, a + 0.12);
        tl.fromTo(q(`${card} .name .w`), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08, ...ni }, a + 0.25);
        tl.fromTo(q(`${card} .ic`), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)", ...ni }, a + 0.45);
        tl.set(q(`${card} .bar`), { scaleX: 0 }, 0);
        tl.set(q(`${card} .cost`), { autoAlpha: 0, y: 20 }, 0);
        // The cost line lands when "The cost:" is spoken.
        tl.to(q(`${card} .bar`), { scaleX: 1, duration: 0.5, ease: "power3.inOut" }, costAt - 0.1);
        tl.to(q(`${card} .cost`), { autoAlpha: 1, y: 0, duration: 0.35 }, costAt);
        tl.fromTo(q(card), { scale: 1 }, { scale: 1.03, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, costAt + 0.05);
        tl.to(q(card), { autoAlpha: 0, y: -60, scale: 0.94, duration: 0.3, ease: "power2.in" }, b - 0.32);
        // Gentle drift so the card never sits dead still.
        tl.fromTo(q(`${card}-wrap`), { y: 0 }, { y: 10, duration: b - a, ease: "sine.inOut", ...ni }, a);

        if (full) {
          tl.fromTo(q(`.ill-${i}`), { autoAlpha: 0, y: 60, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ...ni }, a + 0.2);
          tl.to(q(`.ill-${i}`), { autoAlpha: 0, scale: 1.04, duration: 0.3, ease: "power2.in" }, b - 0.3);
        }
      });

      /* ----- full-mode illustration beats ----- */
      if (full) {
        // 1 · ignore till morning: texts pile up, the boundary holds, morning comes, they waited.
        tl.fromTo(q(".z1, .z2"), { y: 0, autoAlpha: 0.3 }, { y: -16, autoAlpha: 0.8, duration: 0.8, yoyo: true, repeat: 9, stagger: 0.3, ease: "sine.inOut", ...ni }, 3.3);
        tl.fromTo(q(".ill-0 .pile"), { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.55, ease: "back.out(1.6)", ...ni }, 3.9);
        tl.fromTo(q(".dnd"), { scale: 1 }, { scale: 1.1, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, wordAt("one", "boundary"));
        const waitAt = wordAt("one", "clients");
        tl.fromTo(q(".ill-0 .min"), { rotation: 70 }, { rotation: 70 + 360 * 8, duration: 1.4, ease: "power2.inOut", ...ni }, waitAt - 0.6);
        tl.fromTo(q(".ill-0 .hr"), { rotation: 330 }, { rotation: 330 + 240, duration: 1.4, ease: "power2.inOut", ...ni }, waitAt - 0.6);
        tl.to(q(".ill-0 .dawn"), { autoAlpha: 1, duration: 1.0 }, waitAt - 0.4);
        tl.to(q(".ill-0 .moon"), { autoAlpha: 0, y: 60, duration: 0.6 }, waitAt - 0.5);
        tl.to(q(".ill-0 .sun"), { autoAlpha: 1, duration: 0.6 }, waitAt);
        tl.to(q(".ill-0 .dnd"), { autoAlpha: 0, duration: 0.3 }, waitAt - 0.3);
        buzz(".ill-0 .pile", waitAt + 0.3, 5);

        // 2 · work phone: personal stays clean, the work phone still needs her thumbs.
        pop(".ill-1 .clean", wordAt("two", "clean") - 0.1);
        const answerAt = wordAt("two", "still");
        [0, 1, 2].forEach((k) => {
          const t = 13.0 + k * 1.1;
          tl.fromTo(q(`.win-${k}`), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ...ni }, t);
          buzz(".ill-1 .work", t, 5);
          const r = answerAt - 0.2 + k * 0.55;
          tl.fromTo(q(`.wout-${k}`), { autoAlpha: 0, scale: 0.6, transformOrigin: "100% 100%" }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", ...ni }, r);
          tl.fromTo(q(".ill-1 .thumb"), { y: 0 }, { y: -26, duration: 0.1, yoyo: true, repeat: 1, ...ni }, r - 0.15);
        });

        // 3 · let it answer: routine reply goes out as her; the tricky one waits.
        tl.fromTo(q(".a-in"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, ...ni }, 22.7);
        tl.fromTo(q(".a-out"), { autoAlpha: 0, scale: 0.6, transformOrigin: "100% 100%" }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)", ...ni }, wordAt("three", "answers"));
        const askAt = wordAt("three", "asks");
        tl.fromTo(q(".ask"), { autoAlpha: 0, y: 220 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power4.out", ...ni }, wordAt("three", "pings"));
        tl.fromTo(q(".ask .badge"), { scale: 1 }, { scale: 1.12, duration: 0.16, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, wordAt("three", "decision"));
        tl.fromTo(q(".ask"), { scale: 1 }, { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut", ...ni }, askAt);
        tl.fromTo(q(".ask .badge"), { scale: 1 }, { scale: 1.12, duration: 0.16, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, wordAt("three", "tricky"));
      }

      /* ===== CTA 32–35: the three cards side by side, equal ===== */
      const [ca] = BEATS.cta;
      tl.fromTo(q(".tile"), { autoAlpha: 0, y: 80, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.7)", stagger: 0.1, ...ni }, ca + 0.02);
      tl.fromTo(q(".cta"), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(2)", ...ni }, ca + 0.5);
      tl.fromTo(q(".tile"), { y: 0 }, { y: -22, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut", stagger: 0.35, ...ni }, ca + 1.1);
      tl.fromTo(q(".cta"), { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", ...ni }, ca + 2.0);
      if (SHOW_WORDMARK) tl.fromTo(q(".mark"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, ...ni }, ca + 0.9);

      /* ===== Karaoke captions ===== */
      CAPTIONS.forEach((c, k) => {
        const next = CAPTIONS[k + 1];
        const off = next && next.start - c.end < 0.9 ? next.start - 0.02 : c.end + 0.45;
        const cap = `.cap-${k}`;
        tl.fromTo(q(cap), { autoAlpha: 0, scale: 0.92, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.14, ease: "power2.out", ...ni }, c.start - 0.06);
        c.words.forEach((w, j) => {
          tl.fromTo(q(`${cap} .cw-${j}`), { opacity: 0.38, scale: 1 }, { opacity: 1, scale: 1.06, duration: 0.08, ...ni }, w.start);
          tl.to(q(`${cap} .cw-${j}`), { scale: 1, duration: 0.14, ease: "power2.out" }, Math.min(w.end, w.start + 0.2));
        });
        tl.set(q(cap), { autoAlpha: 0 }, Math.min(off, REEL_DURATION - 0.001));
      });

      tl.set({}, {}, REEL_DURATION);
      tl.seek(0);
      onReady?.({ tl, duration: REEL_DURATION });
      if (autoplay) tl.play(0);
      tl.eventCallback("onComplete", () => {
        if (autoplay) tl.play(0);
      });
    },
    { scope: root, dependencies: [mode] },
  );

  const capColor = (w: string) => {
    const b = bare(w);
    if (CAPTION_COST.some((x) => x.toLowerCase() === b)) return COST;
    if (CAPTION_PRO.some((x) => x.toLowerCase() === b)) return PRO;
    return "#fff";
  };

  return (
    <div
      ref={root}
      data-mode={mode}
      className={cn("relative overflow-hidden font-ui", full ? "" : "bg-transparent")}
      style={{
        width: REEL_WIDTH,
        height: REEL_HEIGHT,
        background: full ? `radial-gradient(circle at 50% 30%, ${B.bg} 0%, ${B.warm} 60%, oklch(0.9 0.04 55) 100%)` : "transparent",
      }}
    >
      <div className="void hidden" />

      {full && (
        <>
          <IllIgnore />
          <IllWorkPhone />
          <IllLetItAnswer />
        </>
      )}

      {/* Hook */}
      <div className="absolute inset-x-0 top-[230px] flex flex-col items-center gap-[40px] px-[60px]">
        <Pill className="hook">
          <Words text={OST.hook} />
        </Pill>
        <div className="flex gap-[36px]">
          {OPTIONS.map((o, i) => {
            const Icon = ICONS[i];
            return (
              <div key={i} className="hook-slot grid h-[200px] w-[200px] place-items-center rounded-[44px] bg-white shadow-[0_24px_50px_rgba(15,14,12,.22)]">
                <Icon size={92} strokeWidth={2} color={B.copper} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Option cards: one slot, same size for all three */}
      {OPTIONS.map((_, i) => (
        <div key={i} className={`opt-${i}-wrap absolute inset-x-0 top-[220px] flex justify-center`}>
          <OptionCard i={i} className={`opt-${i}`} />
        </div>
      ))}

      {/* CTA: all three, equal */}
      <div className="absolute inset-x-0 top-[220px] flex justify-center gap-[22px]">
        {OPTIONS.map((_, i) => (
          <OptionCard key={i} i={i} compact />
        ))}
      </div>
      <div className={cn("absolute inset-x-0 flex flex-col items-center", full ? "top-[860px]" : "top-[1150px]")}>
        <Pill className="cta text-[78px]" dark={!full}>
          {OST.cta}
        </Pill>
      </div>
      {SHOW_WORDMARK && (
        <div className="mark absolute inset-x-0 top-[1640px] flex justify-center">
          <div className={cn("rounded-full px-[34px] py-[16px]", full ? "" : "bg-[rgba(15,14,12,0.6)]")}>
            <Wordmark size={54} light={!full} />
          </div>
        </div>
      )}

      {/* Karaoke captions (spoken words, verbatim) */}
      <div className="absolute inset-x-0 top-[1400px] h-[200px]">
        {CAPTIONS.map((c, k) => (
          <div key={k} className={`cap cap-${k} absolute inset-x-0 top-0 flex justify-center px-[70px]`}>
            <div className="max-w-[940px] rounded-[30px] px-[36px] py-[18px] text-center text-[64px] font-extrabold leading-[1.15] tracking-[-0.02em]" style={{ backgroundColor: "rgba(15,14,12,0.78)" }}>
              {c.words.map((w, j) => (
                <span key={j} className={`cw-${j} mr-[0.3em] inline-block last:mr-0`} style={{ color: capColor(w.text) }}>
                  {w.text}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
