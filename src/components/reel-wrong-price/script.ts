// "What if it quotes the wrong price?" (30s), for cHairsideAI. Screen recording + voiceover.
// Voiceover lines are rendered as captions. Words and on-screen text are verbatim from Jay's script.
export const REEL_DURATION = 30;
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

/* cHairsideAI brand tokens (design_handoff_chairsideai/starter_code/design/tokens.json). */
export const BRAND = {
  ink: "#0F0E0C",
  inkSoft: "rgba(15,14,12,0.62)",
  inkLight: "rgba(15,14,12,0.42)",
  bg: "#FBFAF7",
  warm: "#F5F0E6",
  appBg: "#fdfcf8",
  surfaceWarm: "#faf7f0",
  copper: "oklch(0.55 0.14 32)",
  copperDeep: "oklch(0.42 0.13 32)",
  copperTint: "oklch(0.97 0.025 35)",
  copperSoft: "oklch(0.94 0.05 35)",
  copperLight: "oklch(0.80 0.10 45)",
  forest: "oklch(0.45 0.09 145)",
  rule: "rgba(15,14,12,0.08)",
  ruleHard: "rgba(15,14,12,0.16)",
  rust: "oklch(0.5 0.16 28)",
};

export const CLIENT_NAME = "Jess L.";
export const CLIENT_TEXT = "How much for a full head of highlights?";

/**
 * CLAIM CHECK (flag wording). The script's flag is kept verbatim. In the app, a rule-based pause
 * reads "Paused: rule "<name>" requires approval" and a judgment pause shows the AI's reasoning,
 * e.g. the tape-ins sample: "Pricing ranges by length/density. Needs your judgment + consult."
 * "price depends on length" matches that reasoning, so it sits where the app puts why-paused:
 * one line, inline above the draft, next to the NEEDS YOU pill and confidence dots.
 */
export const FLAG = "Needs your OK: price depends on length";
/** Confidence dots: 2 of 3 = the 0.70–0.92 band, which drafts and waits (never auto-sends). */
export const CONFIDENCE = [1, 1, 0];

/** The AI's draft, then the stylist's edit (she swaps the price). Prices are illustrative. */
export const DRAFT_BEFORE = "Hi love! 🤎 Full highlights start at";
export const DRAFT_PRICE_AI = "$185";
export const DRAFT_PRICE_EDIT = "$210";
export const DRAFT_AFTER = "but it depends on your length. Can you send me a pic?";

/**
 * CLAIM CHECK: "Nothing goes out on a price until I say so." Holds under the app's defaults:
 * onboarding scope defaults to "Ask before sending" (AI drafts everything · you approve), and
 * autopilot is opt-in. With autopilot ON, only pricing questions over $200 are a default
 * Never-auto-handle rule, so a cheaper price could auto-send at ≥0.92 confidence. The thread
 * header shows the app's own scope label so the video shows the default mode it describes.
 */
export const SCOPE_LABEL = "AI scope · Ask before sending";
export const SENT_STAMP = "sent · approved by you";

/** Voiceover, rendered as karaoke captions: [text, start, end] in seconds. */
export const VO: [string, number, number][] = [
  ["What if it quotes the wrong price?", 0.25, 2.7],
  ["It drafts.", 4.6, 5.6],
  ["I approve, edit, or reject.", 7.2, 10.2],
];

export const OST = {
  claim: "Nothing goes out on a price until I say so.",
  title: "You stay the stylist.",
  cta: "Link in bio",
};

export const CAPTION = "Would you let an assistant answer pricing questions? #hairstylist #salonpricing";

/** Shot boundaries, in seconds. */
export const CUTS = [0, 3, 12, 22];
