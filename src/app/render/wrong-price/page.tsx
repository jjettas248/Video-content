"use client";

import type { ReelHandle } from "@/components/reel/Reel";
import { ReelWrongPrice } from "@/components/reel-wrong-price/ReelWrongPrice";

// Frame-accurate render target for "What if it quotes the wrong price?".
export default function RenderWrongPrice() {
  return (
    <ReelWrongPrice
      autoplay={false}
      onReady={(h: ReelHandle) => {
        (window as unknown as { __reel: ReelHandle }).__reel = h;
      }}
    />
  );
}
