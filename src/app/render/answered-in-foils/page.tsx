"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { ReelFoils } from "@/components/reel-foils/ReelFoils";

// Frame-accurate render target for Script 3, "Answered while my hands were in foils" (full version).
export default function RenderAnsweredInFoils() {
  return (
    <ReelFoils
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
