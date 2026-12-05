// Script 1 – The 10:47pm text (20s). On-screen text is verbatim from the script.
export const REEL_DURATION = 20;
export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

export const CLIENT_NAME = "Brianna";
export const CLIENT_TEXT = "hey do u have anything Thursday??";

/**
 * CLAIM CHECK: must match, word for word, what the product actually sends.
 * PLACEHOLDER until confirmed. Change it here and re-render; nothing else needs editing.
 */
export const WORK_NUMBER_REPLY =
  "Hi Brianna! Got your message. I’ll check Thursday and get back to you first thing tomorrow morning.";
export const WORK_NUMBER_LABEL = "Sent from your work number";

/**
 * CLAIM CHECK: the "waits for me" approval card is only shown when approval is
 * on by default in the product. Set to false to drop the card (the line stays).
 */
export const APPROVAL_ON_BY_DEFAULT = true;
export const PRICING_QUESTION = "how much for a full balayage + toner?";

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
