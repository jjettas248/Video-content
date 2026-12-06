// Script 3 – Answered while my hands were in foils (30s), for cHairsideAI.
// Spoken lines and on-screen text are verbatim from the script.
export { BRAND } from "@/components/reel-1047/script";

export const REEL_DURATION = 30;
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

export const STYLIST_NAME = "Jordan";
export const CLIENT_NAME = "Tay";
export const CLIENT_TEXT = "hiii do u have a Thursday spot?? 🥹";

/**
 * CLAIM CHECK (reply timer). The script says not to show a number of seconds until the reply
 * time has been measured in a real test. While this is null the timer shows a clearly marked
 * placeholder. Once measured, set it to the exact display string, e.g. "0:41".
 */
export const MEASURED_REPLY_TIME: string | null = null;
export const REPLY_TIME_PLACEHOLDER = "[MEASURED TIME]";

/**
 * The app has no fixed reply: each one is drafted in the stylist's voice from her calendar.
 * These lines follow the app's own sample replies (flow.jsx / client-side.jsx).
 * The client is a returning one on purpose: "first message from a new client" is a
 * Never auto-handle rule that is ON by default, so a new client would wait for approval.
 */
export const AI_REPLY = "Hey Tay!! 🤎 Thursday I’ve got 11:30 or 3:00 open. Want me to grab one?";
export const CLIENT_PICK = "3!! 🙏";
export const AI_LINK_REPLY = "Got you for Thu 3:00 🤎 link below to lock it in. Booking confirm follows by text.";

/**
 * CLAIM CHECK (booking-link flow). The designs (client-side.jsx) show this path: the AI texts a
 * short link, the client opens pay.chairsideai.com in her browser, pays a deposit, and sees
 * "BOOKED · DEPOSIT RECEIVED". There is no separate "booking-link fallback" screen in the
 * designs, so the reel uses the deposit link. Edit these if the real flow differs.
 */
export const BOOKING = {
  service: "Balayage refresh",
  when: "Thursday · 3:00 pm",
  whenShort: "Thu · 3:00 pm",
  deposit: "$40",
  url: "pay.chairsideai.com/t-7rq2",
  host: "pay.chairsideai.com",
};

/** Autopilot is opt-in (default scope is ask-first), so the thread says it is on. */
export const SHOW_AUTOPILOT_LABEL = true;

/** Inbox at the end: three handled by the AI, one held by a Never auto-handle rule (ON by default). */
export const INBOX = [
  { name: "Tay", last: "AI booked: Balayage refresh · Thu 3pm", tag: "AI booked", time: "now" },
  { name: "Mia R.", last: "AI replied: “yes! bring your inspo pics 🤎”", tag: "AI replied", time: "6m" },
  { name: "Dani", last: "AI moved Wed 11am → Fri 1pm", tag: "AI handled", time: "14m" },
] as const;
export const FLAGGED = {
  name: "Sara K.",
  last: "can we talk about fixing my color from last time?",
  rule: "rule: refund / complaint",
  time: "9m",
};

export const LINES = {
  open: "A client just texted for a Thursday spot and I’m mid-balayage.",
  booking: "She’s booking and I haven’t touched my phone.",
  summary: "3 handled. 1 waiting for me.",
  cta: "Link in bio",
};

export const CAPTION = "What do you do when a client texts mid-service? #hairstylist #balayage #boothrenter";

/** Shot boundaries, in seconds. */
export const CUTS = [0, 3, 11.9, 20, 26.5];
