// Script 5 – The 7am cancel text (25s), for cHairsideAI. Screen recording only.
// Script on-screen text is verbatim. The 3–13s lines are ours (the script says "describe only
// what the product really does"); each is backed by a CLAIM CHECK note below.
export const REEL_DURATION = 25;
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
  forestTint: "oklch(0.95 0.04 145)",
  rule: "rgba(15,14,12,0.08)",
  ruleHard: "rgba(15,14,12,0.16)",
  smsIncoming: "#E9E9EB",
};

export const CLIENT_NAME = "Kayla";
export const CLIENT_SERVICE = "balayage + toner";
/** Verbatim from the script. */
export const CLIENT_TEXT = "so sorry, I need to cancel today";
export const CLIENT_STAMP = "Sat 7:02 AM";

/**
 * CLAIM CHECK: default scope is ask-first (autopilot is opt-in), so the reply waits for her
 * Approve as a "NEEDS YOU" card with the app's draft block. The app has no fixed reply; this
 * draft follows the app's own sample replies and rebook nudge (client-side.jsx: offers real
 * open times from her calendar). It shows the deposit being kept on the stylist's side (see DEPOSIT_KEPT).
 */
export const APPROVAL_RULE = "ask-first · you approve before it sends";
export const DRAFT_REPLY = "No worries at all Kayla 🤎 hope everything’s ok! Want a new time? I’ve got Thu 2:30 or Fri 4 open.";
export const SENT_STAMP = "7:03 AM · sent";

/**
 * CLAIM CHECK: BookingProvider.cancel(bookingId, reason) in SPEC.md cancels the booking in her
 * existing salon software / calendar, which frees the slot. Shown as a synced calendar event.
 */
export const CAL_SYNC = "Cancelled · synced to your calendar";

/**
 * CLAIM CHECK (Jay chose to show this, 2026-12-06): deposit rules in v7.jsx: "$50 flat (color)",
 * "Cancel + auto-refund: if client cancels >48h ahead"; client pay page (client-side.jsx):
 * "Within 24h, deposit holds the chair." A 7:02am cancel for 10:00 is inside 24h, so it's kept.
 */
export const DEPOSIT_KEPT = "$50 deposit kept · cancelled inside 24h";

export const OST = {
  // 0–3s, verbatim
  open: "7:02am. Her 10:00 just cancelled.",
  // 3–13s, ours, only what the product does
  drafts: "My AI drafts the reply in my voice.",
  approve: "I tap approve. It offers her a new time.",
  freed: "Her 10:00 opens up. The deposit stays.",
  // 13–25s, verbatim
  scramble: "No 7am scramble.",
  cta: "Link in bio",
};

export const CAPTION = "Do clients cancel by text at your chair too? #hairstylist #noshows";

/** Shot boundaries, in seconds. */
export const CUTS = [0, 3, 13, 21];
