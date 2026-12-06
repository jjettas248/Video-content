// Script 1 – The 10:47pm text (20s), for cHairsideAI. On-screen text is verbatim from the script.
export const REEL_DURATION = 20;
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

export const CLIENT_NAME = "Brianna";
export const CLIENT_TEXT = "hey do u have anything Thursday??";

/**
 * CLAIM CHECK: the app has no fixed reply. It drafts each one in the stylist's voice from
 * her real calendar. This line follows the app's own sample replies (convo.jsx / flow.jsx:
 * "Thursday 2:30 or Friday 4 are open… Want me to grab one?"). The AI-sent bubble style,
 * "AI · SENT AS YOU" label and "· sent" stamp are the app's.
 */
export const WORK_NUMBER_REPLY = "Hi Brianna!! 🤎 Thursday I’ve got 11:30 or 2:30 open. Want me to grab one?";
export const REPLY_STAMP = "10:48 PM · sent";

/**
 * The app's default scope is ask-first; an unattended reply needs autopilot on. When true the
 * thread header shows the app's own "autopilot ON · in your tone" label so the video doesn't
 * imply the reply is default behaviour.
 */
export const SHOW_AUTOPILOT_LABEL = true;

/**
 * CLAIM CHECK: "Pricing questions over $200" is a Never auto-handle rule that is ON by default
 * (settings.jsx), so a balayage price question waits for her OK out of the box.
 * Set to false to drop the card (the line stays).
 */
export const APPROVAL_ON_BY_DEFAULT = true;
export const PRICING_QUESTION = "how much for a full balayage + toner?";
export const PRICING_RULE = "rule: pricing questions over $200";
export const PRICING_DRAFT = "Full balayage + toner starts at $245 🤎 Want me to hold Thursday 2:30 for you?";

export const OST = {
  pov: "POV: it’s 10:47pm Sunday.",
  replyNow: "Reply now and she texts every Sunday.",
  waitTill: "Wait till morning and she wonders if I forgot her.",
  spoken: "My work number got it.",
  tricky: "Anything tricky waits for me.",
  title: "Be reachable without being on call.",
  cta: "Link in bio",
};

export const CAPTION = "How do you handle client texts at 10pm? #hairstylist #boothrenter #stylistlife";

/** Shot boundaries, in seconds. */
export const CUTS = [0, 3, 7, 13, 18];
