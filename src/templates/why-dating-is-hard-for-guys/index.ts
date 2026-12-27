import { REELS_CANVAS, REELS_SAFE_ZONE } from "@/meme/formats"
import { defineTemplate } from "@/meme/types"

import { DatingMeme, type DatingValues, type OverrideKey } from "./meme"

const OVERRIDES: { id: OverrideKey; label: string }[] = (
  [2, 3, 4, 5, 6, 7, 8, 9, 10] as const
).map((row) => ({ id: `guy${row}`, label: `Guy ${row}` }))

export default defineTemplate<DatingValues>({
  id: "why-dating-is-hard-for-guys",
  name: "Why dating is hard for guys",
  canvas: REELS_CANVAS,
  safeZones: [REELS_SAFE_ZONE],
  fields: [
    {
      type: "text",
      id: "title",
      label: "Title",
      maxLength: 160,
      multiline: true,
    },
    {
      type: "text",
      id: "targetLabel",
      label: "Top guy's label",
      maxLength: 240,
      multiline: true,
    },
    {
      type: "toggle",
      id: "showTargetLabel",
      label: "Show top guy's label",
      description: "Turn off to give his picture more space.",
    },
    {
      type: "image",
      id: "targetImage",
      label: "Top guy's picture",
      description: "Replaces the figure all the arrows point to.",
    },
    {
      type: "image",
      id: "lastImage",
      label: "Bottom guy's picture",
      description: "Replaces the last figure, with only one arrow.",
    },
    {
      type: "toggle",
      id: "showLastLabel",
      label: "Show bottom guy's label",
      description: "Turn off to show him without text.",
    },
    {
      type: "text",
      id: "others",
      label: "Other guys",
      description: "Sets all 9 labels at once.",
      maxLength: 120,
    },
    {
      type: "group",
      id: "overrides",
      label: "Edit guys one by one",
      description:
        "Numbered from the top. Leave a field empty to use the shared label.",
      fields: OVERRIDES.map((override) => ({
        ...override,
        type: "text",
        maxLength: 120,
        inheritsFrom: "others",
      })),
    },
  ],
  defaults: {
    title: "Why dating is hard for guys",
    targetLabel: "Top 10% of men – Attractive, tall, rich, drive a luxury car.",
    showTargetLabel: true,
    targetImage: null,
    lastImage: null,
    showLastLabel: true,
    others: "Average guy",
    guy2: "",
    guy3: "",
    guy4: "",
    guy5: "",
    guy6: "",
    guy7: "",
    guy8: "",
    guy9: "",
    guy10: "",
  },
  Component: DatingMeme,
})
