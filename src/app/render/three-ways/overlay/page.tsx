"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { ReelThreeWays } from "@/components/reel-three-ways/ReelThreeWays";

// Graphics-only render target for Script 7. Render with REEL_ALPHA=1 (difference matte).
export default function RenderThreeWaysOverlay() {
  return (
    <ReelThreeWays
      mode="overlay"
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
