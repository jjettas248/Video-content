// Script 6 – "Everyone says stop answering after hours" (35s), for cHairsideAI.
// On camera: stylist or founder, phone selfie, no b-roll. Spoken lines and on-screen text are verbatim.
export const REEL_DURATION = 35;
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

/**
 * The script leaves "[building / testing]" open in the 30–35s line. Switch it here; the caption
 * and its timing follow automatically.
 */
export const BUILD_VERB: "building" | "testing" = "building";

/* cHairsideAI brand tokens (design_handoff_chairsideai/starter_code/design/tokens.json). */
export const BRAND = {
  ink: "#0F0E0C",
  inkSoft: "rgba(15,14,12,0.62)",
  inkLight: "rgba(15,14,12,0.42)",
  bg: "#FBFAF7",
  warm: "#F5F0E6",
  copper: "oklch(0.55 0.14 32)",
  copperDeep: "oklch(0.42 0.13 32)",
  copperTint: "oklch(0.97 0.025 35)",
  copperSoft: "oklch(0.94 0.05 35)",
  copperLight: "oklch(0.80 0.10 45)",
  forest: "oklch(0.45 0.09 145)",
  rule: "rgba(15,14,12,0.08)",
  ruleHard: "rgba(15,14,12,0.16)",
  smsIncoming: "#E9E9EB",
};

/** One row per script beat: time range, the spoken line (captions) and the on-screen text. */
export const BEATS = [
  { start: 0, end: 3, words: "Everyone says: stop answering clients after hours.", ost: "Everyone says: stop answering clients after hours." },
  {
    start: 3,
    end: 12,
    words: "Fine. But a client who texts at 9pm and hears nothing until noon is wondering if you forgot about her.",
    ost: "Silence has a cost.",
  },
  { start: 12, end: 22, words: "So your options are be on call, or be silent. Neither is great.", ost: "On call or silent?" },
  {
    start: 22,
    end: 30,
    words: "There's a third: a work number that answers for you. You only deal with what needs you.",
    ost: "A third option.",
  },
  { start: 30, end: 35, words: `That's what I'm ${BUILD_VERB}. Link in bio if you want to try it.`, ost: "Link in bio" },
] as const;

export const CAPTION = "How do you handle after-hours client texts? #hairstylist #boundaries #boothrenter";

/* ---------- illustrative UI copy (not spoken) ---------- */

export const CLIENT_NAME = "Mia";
export const CLIENT_TEXT = "hey are you booking next week? 🙏";

/**
 * CLAIM CHECK: the app has no fixed reply; each one is drafted in the stylist's voice from her
 * calendar. This follows the app's own sample replies ("Thursday 2:30 or Friday 4 are open…
 * Want me to grab one?"). Autopilot is opt-in (default scope is ask-first), so the thread shows
 * the app's "autopilot ON · in your tone" label.
 */
export const AI_REPLY = "Hi Mia!! 🤎 Thursday 2:30 or Friday 4 are open. Want me to grab one?";
export const AI_STAMP = "9:03 PM · sent";

/**
 * "You only deal with what needs you": the triage list. "Pricing questions over $200" is a
 * Never auto-handle rule that is ON by default (settings.jsx), so that one waits for her.
 * Inspo photos are auto-saved to the client's profile in the designs.
 */
export const TRIAGE = [
  { who: "Jordan", text: "can I move to Friday?", status: "handled" },
  { who: "Tay", text: "sent 3 inspo pics", status: "saved" },
  { who: "Ash", text: "running 10 min late!", status: "handled" },
  { who: "Rae", text: "how much for balayage + toner?", status: "needs" },
] as const;
export const TRIAGE_RULE = "rule: pricing questions over $200";

/** Shot boundaries, in seconds. */
export const CUTS = BEATS.map((b) => b.start);

/* ---------- caption timing ---------- */

export type CapWord = { text: string; t: number };
export type CapChunk = { beat: number; words: CapWord[]; start: number; end: number };

/**
 * Spreads each beat's words across its time range, weighted by word length, with extra room
 * after commas and full stops (where a speaker pauses). Then groups them into short chunks.
 * Replace with real word timestamps once the footage exists.
 */
function timeWords() {
  const out: { beat: number; text: string; t: number; brk: boolean }[] = [];
  BEATS.forEach((b, beat) => {
    const words = b.words.split(" ");
    const lead = 0.15;
    const tail = beat === BEATS.length - 1 ? 1.2 : 0.4;
    const weight = (w: string) => w.length + 2 + (/[.:?]$/.test(w) ? 6 : /,$/.test(w) ? 3 : 0);
    const total = words.reduce((s, w) => s + weight(w), 0);
    const span = b.end - b.start - lead - tail;
    let acc = 0;
    words.forEach((w) => {
      out.push({ beat, text: w, t: b.start + lead + (acc / total) * span, brk: /[.,:?]$/.test(w) });
      acc += weight(w);
    });
  });
  return out;
}

export const CAPTION_CHUNKS: CapChunk[] = (() => {
  const words = timeWords();
  const chunks: CapChunk[] = [];
  let cur: CapWord[] = [];
  let beat = 0;
  const flush = () => {
    if (cur.length) chunks.push({ beat, words: cur, start: cur[0].t, end: 0 });
    cur = [];
  };
  // Start a new chunk before these words so captions break where a speaker would.
  const BREAK_BEFORE = new Set(["if", "and", "that", "is", "what", "be", "at"]);
  words.forEach((w, i) => {
    if (w.beat !== beat || (cur.length >= 2 && BREAK_BEFORE.has(w.text))) flush();
    beat = w.beat;
    cur.push({ text: w.text, t: w.t });
    const next = words[i + 1];
    if (w.brk || cur.length >= 6 || !next || next.beat !== w.beat) flush();
  });
  chunks.forEach((c, i) => {
    const next = chunks[i + 1];
    const beatEnd = BEATS[c.beat].end;
    c.end = next && next.beat === c.beat ? next.start : beatEnd - 0.1;
  });
  return chunks;
})();
