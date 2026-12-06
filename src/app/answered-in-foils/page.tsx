"use client";

import { ReelPlayer } from "@/components/reel/ReelPlayer";
import { ReelFoils } from "@/components/reel-foils/ReelFoils";

export default function AnsweredInFoilsPage() {
  return <ReelPlayer reel={ReelFoils} />;
}
