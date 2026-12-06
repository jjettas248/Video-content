"use client";

import { useEffect } from "react";
import type { ReelHandle } from "@/components/reel/Reel";
import { ReelFoils } from "@/components/reel-foils/ReelFoils";

// Graphics-only render target on a transparent page, for compositing over the real footage
// (gloved hands + screen recording). Render with REEL_ALPHA=1.
export default function RenderAnsweredInFoilsOverlay() {
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);
  return (
    <ReelFoils
      mode="overlay"
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
