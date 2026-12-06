"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { Reel1204 } from "@/components/reel-1204/Reel1204";

// Frame-accurate render target for "12:04am. 14 screenshots." (full illustrated version).
export default function Render1204() {
  return (
    <Reel1204
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
