"use client";

import { useEffect } from "react";
import type { ReelHandle } from "@/components/reel/Reel";
import { Reel1204 } from "@/components/reel-1204/Reel1204";

// Graphics-only render target on a transparent page, for compositing over the stylist footage
// and the screen recording. Render with REEL_ALPHA=1 (black/white difference matte).
export default function Render1204Overlay() {
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);
  return (
    <Reel1204
      mode="overlay"
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
