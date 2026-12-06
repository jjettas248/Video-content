"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { Reel7am } from "@/components/reel-7am/Reel7am";

// Frame-accurate render target for "The 7am cancel text".
export default function Render7amCancel() {
  return (
    <Reel7am
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
