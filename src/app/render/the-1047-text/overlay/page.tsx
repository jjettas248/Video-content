"use client";

import { useEffect } from "react";
import type { ReelHandle } from "@/components/reel/Reel";
import { Reel1047 } from "@/components/reel-1047/Reel1047";

// Graphics-only render target on a transparent page, for compositing over real footage.
// Render with REEL_ALPHA=1 so frames keep their alpha channel.
export default function Render1047Overlay() {
  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);
  return (
    <Reel1047
      mode="overlay"
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
