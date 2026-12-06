// Script 2 – "12:04am. 14 screenshots." (25s, variant B), for cHairsideAI.
// On-screen text and spoken words are verbatim from Jay's script.
export { BRAND, REEL_HEIGHT, REEL_WIDTH } from "@/components/reel-1047/script";

export const REEL_DURATION = 25;

export const CLIENT_NAME = "Kayla";
export const CLIENT_FULL = "Kayla R.";
export const PHOTO_COUNT = 14;

/** The client's one line, verbatim from the script. */
export const CLIENT_LINE = "this but shorter + my color is like this??";

/**
 * CLAIM CHECK: the designs show inspo photos auto-saved and auto-tagged to the client's profile,
 * linked to her next appointment ("inspo + notes pre-loaded"). Jay confirmed on 2026-12-06 that the
 * assistant also asks which part of each photo she likes; the designs don't draw that, so the
 * question below is written in the app's own reply voice (convo.jsx / flow.jsx).
 * Set to false to drop the question and answer (photos still save and tag).
 */
export const ASKS_FOLLOW_UP = true;
export const AI_QUESTION = "Obsessed with these 🤎 Quick q so I get it right: what are you loving in each one, the cut or the color?";
export const CLIENT_ANSWER = "1 + 2 the cut! 5 is my color rn, 7 is the color I want 😍";
export const QUESTION_STAMP = "12:05 AM · sent";

/** Tags the answer puts on the first photos in her profile, in grid order. */
export const PHOTO_TAGS = ["CUT", "CUT", "", "", "COLOR NOW", "", "COLOR GOAL"];

/** Notes in her profile before the appointment, built from her answer. */
export const APPT = "Today 2:30 · cut + color";
export const NOTES: [string, string][] = [
  ["Cut", "pics 1 + 2 · shorter"],
  ["Color now", "pic 5"],
  ["Color goal", "pic 7"],
];

export const OST = {
  hook: "12:04am. 14 screenshots. No context.",
  which: "Which one was she talking about?",
  now: "Now the photos go to her profile, and it asks the questions I’d ask.",
  walkIn: "I walk in knowing what she wants.",
  title: "Stop digging through your DMs.",
  cta: "Link in bio",
};

export const CAPTION = "Where do you keep client inspo photos? #hairstylist #consultation #salonowner";

/** Shot boundaries, in seconds. */
export const CUTS = [0, 3, 8, 15, 22];
