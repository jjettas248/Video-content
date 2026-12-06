"use client";

import { ReelPlayer } from "@/components/reel/ReelPlayer";
import { ReelWrongPrice } from "@/components/reel-wrong-price/ReelWrongPrice";

export default function WrongPricePage() {
  return <ReelPlayer reel={ReelWrongPrice} />;
}
