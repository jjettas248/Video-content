"use client";

import { useEffect } from "react";
import type { ReelHandle } from "@/components/reel/Reel";
import { ReelAfterHours } from "@/components/reel-after-hours/ReelAfterHours";

// Graphics-only render target on a transparent page, for the stylist's selfie footage.
// Render with scripts/render-matte.mjs (difference matte) to keep the alpha channel.
export default function RenderAfterHoursOverlay() {
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);
  return (
    <ReelAfterHours
      mode="overlay"
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
