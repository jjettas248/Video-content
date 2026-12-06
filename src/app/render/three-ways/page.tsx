"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { ReelThreeWays } from "@/components/reel-three-ways/ReelThreeWays";

// Frame-accurate render target for Script 7 (full illustrated version).
export default function RenderThreeWays() {
  return (
    <ReelThreeWays
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
