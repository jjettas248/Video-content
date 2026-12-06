"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { ReelAfterHours } from "@/components/reel-after-hours/ReelAfterHours";

// Frame-accurate render target for Script 6 (full illustrated version).
export default function RenderAfterHours() {
  return (
    <ReelAfterHours
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
