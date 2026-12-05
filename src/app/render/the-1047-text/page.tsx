"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { Reel1047 } from "@/components/reel-1047/Reel1047";

// Frame-accurate render target for "The 10:47pm text" (full illustrated version).
export default function Render1047() {
  return (
    <Reel1047
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
