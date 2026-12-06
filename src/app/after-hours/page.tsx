"use client";

import { ReelPlayer } from "@/components/reel/ReelPlayer";
import { ReelAfterHours } from "@/components/reel-after-hours/ReelAfterHours";

export default function AfterHoursPage() {
  return <ReelPlayer reel={ReelAfterHours} />;
}
