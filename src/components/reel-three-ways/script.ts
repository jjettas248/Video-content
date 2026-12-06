// Script 7 – Three ways stylists handle after-hours texts (35s), for cHairsideAI.
// Spoken words and on-screen text are verbatim from Jay's script.
export { BRAND } from "@/components/reel-1047/script";

export const REEL_DURATION = 35;
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

/** Beats, in seconds (from the script's time column). */
export const BEATS = { hook: [0, 3], one: [3, 12], two: [12, 22], three: [22, 32], cta: [32, 35] } as const;

/** Spoken lines, one per beat, verbatim. Used for the karaoke captions. */
export const SPOKEN: { beat: keyof typeof BEATS; text: string }[] = [
  { beat: "hook", text: "Three ways stylists handle texts after hours, and what each one costs." },
  { beat: "one", text: "One: ignore them till morning. Free, and it builds the boundary. The cost: clients wait." },
  { beat: "two", text: "Two: a separate work phone. Keeps your personal life clean. The cost: you still answer every text." },
  {
    beat: "three",
    text: "Three: something answers for you and only pings you when it needs a decision. The cost: you have to trust it, so mine asks before it sends anything tricky.",
  },
  { beat: "cta", text: "Which one are you?" },
];

/**
 * On-screen text, verbatim. Each option card is split into number / name / cost purely for
 * layout: num + " " + name + " " + cost === the script's on-screen line.
 * The three cards share one component, size and colour so the comparison stays fair.
 */
export const OST = {
  hook: "3 ways. What each costs.",
  cta: "Comment 1, 2 or 3",
};
export const OPTIONS = [
  { num: "1.", name: "Ignore.", cost: "Cost: clients wait." },
  { num: "2.", name: "Work phone.", cost: "Cost: you still answer." },
  { num: "3.", name: "Let it answer.", cost: "Cost: trust." },
] as const;

/**
 * Caption colouring, applied evenly: every option gets its upside in green and its cost in
 * copper, so option 3 is not dressed up more than the first two.
 */
export const CAPTION_PRO = ["Free", "builds", "boundary", "personal", "life", "clean", "only", "pings", "decision"];
export const CAPTION_COST = ["cost", "clients", "wait", "still", "answer", "every", "text", "trust"];

/**
 * CLAIM CHECK (from Jay's cHairsideAI designs, settings.jsx):
 *  - "mine asks before it sends anything tricky": holds. Default scope is ask-first, and the
 *    Never auto-handle rules are ON by default (first message from a new client, pricing over
 *    $200, refund/dispute/complaint, allergy/medical). The full version shows one of those
 *    rules pausing a draft.
 *  - "answers for you and only pings you when it needs a decision" describes autopilot, which
 *    is opt-in (default is ask-first). Like the 10:47pm reel, the full version labels the
 *    thread "autopilot ON · in your tone" so it doesn't read as default behaviour.
 */
export const SHOW_AUTOPILOT_LABEL = true;
export const TRICKY_CLIENT = "Jess";
export const TRICKY_TEXT = "is the toner ok if i’m allergic to PPD?";
export const TRICKY_RULE = "rule: allergy / medical";
export const AUTO_IN = "can I move Friday to 4?";
export const AUTO_REPLY = "Done! You’re Friday at 4 🤎 See you then!";

/** Small wordmark on the last beat. Set false for an unbranded cut. */
export const SHOW_WORDMARK = true;

export const CAPTION = "Which one are you: 1, 2 or 3? #hairstylist #salonowner #boothrenter";

/* ------------------------------------------------------------------ */
/* Word timing for the karaoke captions                                */
/* ------------------------------------------------------------------ */

export type TimedWord = { text: string; start: number; end: number };
export type CaptionChunk = { words: TimedWord[]; start: number; end: number };

/**
 * No audio track yet, so each beat's words are spread across its window by length, with
 * small pauses after punctuation. Re-time here once the voice-over exists.
 */
function timeBeat(text: string, t0: number, t1: number): TimedWord[] {
  const words = text.split(" ");
  const lead = 0.15;
  const tail = 0.35;
  const weight = (w: string) => 0.55 + w.replace(/[^a-z0-9’']/gi, "").length * 0.09;
  const pause = (w: string) => (/[.:?]$/.test(w) ? 0.5 : /,$/.test(w) ? 0.3 : 0);
  const total = words.reduce((s, w, i) => s + weight(w) + (i < words.length - 1 ? pause(w) : 0), 0);
  const k = (t1 - t0 - lead - tail) / total;
  let t = t0 + lead;
  return words.map((w) => {
    const start = t;
    const end = t + weight(w) * k;
    t = end + pause(w) * k;
    return { text: w, start, end };
  });
}

function chunk(words: TimedWord[]): CaptionChunk[] {
  const out: CaptionChunk[] = [];
  let cur: TimedWord[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    const chars = cur.reduce((s, x) => s + x.text.length + 1, 0);
    if (/[.,:?]$/.test(w.text) || cur.length >= 4 || chars > 22) flush();
  }
  flush();
  return out;
}

export const CAPTIONS: CaptionChunk[] = SPOKEN.flatMap(({ beat, text }) => chunk(timeBeat(text, BEATS[beat][0], BEATS[beat][1])));
