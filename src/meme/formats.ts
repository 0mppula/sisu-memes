import type { SafeZone } from "./types"

/** Instagram Reels: 9:16, with room left for the Reels interface. */
export const REELS_CANVAS = { width: 1080, height: 1920 }

export const REELS_SAFE_ZONE: SafeZone = {
  label: "Reels safe zone",
  x: 60,
  y: 220,
  width: 900,
  height: 1280,
}
