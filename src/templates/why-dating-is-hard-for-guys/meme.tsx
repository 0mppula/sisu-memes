import { CroppedImage } from "@/meme/cropped-image"
import { FittedText } from "@/meme/fitted-text"
import { REELS_CANVAS, REELS_SAFE_ZONE } from "@/meme/formats"
import type { ImageValue } from "@/meme/types"

import { Arrow, type Point } from "./arrow"
import { Man, PICTOGRAM_RATIO, Woman } from "./pictograms"

export type OverrideKey = `guy${2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`

export type DatingValues = {
  title: string
  targetLabel: string
  targetImage: ImageValue | null
  others: string
} & Record<OverrideKey, string>

const BACKGROUND = "#d6d6d6"
const INK = "#161616"
const PINK = "#e8559a"
const BLUE = "#2b6fd6"

const ROWS = Array.from({ length: 10 }, (_, index) => index)
const rowY = (row: number) => 430 + row * 115

const SAFE_RIGHT = REELS_SAFE_ZONE.x + REELS_SAFE_ZONE.width
const SAFE_BOTTOM = REELS_SAFE_ZONE.y + REELS_SAFE_ZONE.height

const WOMAN_X = 110
const MAN_X = 600
const LABEL_X = 670
/** The last row is centered 35px above the safe zone's edge. */
const ROW_HEIGHT = (SAFE_BOTTOM - rowY(9)) * 2

const TARGET: Point = { x: MAN_X, y: rowY(0) }
const TARGET_HEIGHT = 132
const TARGET_IMAGE_SIZE = 140
/** Clears an uploaded image, whose right edge is at LABEL_X. */
const TARGET_IMAGE_LABEL_X = 688

const ARROW_START_X = WOMAN_X + 36
/** Distance from the target's center to the arrow tips. */
const TIP_DISTANCE = 83
/** The default figure is narrow, so tips come in closer from the side. */
const FIGURE_TIP_DISTANCE_X = 72
/** Tips run from the target's upper left (row 1) to its lower edge (row 9). */
const FIRST_TIP_ANGLE = 206
const LAST_TIP_ANGLE = 113

type TargetShape = "figure" | ImageValue["crop"]

function targetTip(row: number, shape: TargetShape): Point {
  const degrees =
    FIRST_TIP_ANGLE + (row / 8) * (LAST_TIP_ANGLE - FIRST_TIP_ANGLE)
  const cos = Math.cos((degrees * Math.PI) / 180)
  const sin = Math.sin((degrees * Math.PI) / 180)
  // Project onto a square outline so tips don't land on the image's corner.
  const stretch =
    shape === "square" ? 1 / Math.max(Math.abs(cos), Math.abs(sin)) : 1
  const distanceX = shape === "figure" ? FIGURE_TIP_DISTANCE_X : TIP_DISTANCE
  return {
    x: TARGET.x + cos * distanceX * stretch,
    y: TARGET.y + sin * TIP_DISTANCE * stretch,
  }
}

export function DatingMeme({ values }: { values: DatingValues }) {
  const { title, targetLabel, targetImage, others } = values
  const targetLabelX = targetImage ? TARGET_IMAGE_LABEL_X : LABEL_X

  return (
    <>
      <rect
        width={REELS_CANVAS.width}
        height={REELS_CANVAS.height}
        fill={BACKGROUND}
      />

      <FittedText
        text={title}
        x={REELS_SAFE_ZONE.x + REELS_SAFE_ZONE.width / 2}
        centerY={260}
        minTop={REELS_SAFE_ZONE.y}
        width={REELS_SAFE_ZONE.width}
        height={124}
        maxSize={64}
        weight={800}
        anchor="middle"
        fill={INK}
      />

      {ROWS.map((row) => (
        <Woman
          key={row}
          centerX={WOMAN_X}
          centerY={rowY(row)}
          height={ROW_HEIGHT}
          fill={PINK}
        />
      ))}

      {ROWS.slice(0, 9).map((row) => (
        <Arrow
          key={row}
          from={{ x: ARROW_START_X, y: rowY(row) }}
          to={targetTip(row, targetImage?.crop ?? "figure")}
          color={INK}
        />
      ))}
      <Arrow
        from={{ x: ARROW_START_X, y: rowY(9) }}
        to={{ x: MAN_X - (ROW_HEIGHT * PICTOGRAM_RATIO) / 2 - 14, y: rowY(9) }}
        color={INK}
      />

      {targetImage ? (
        <CroppedImage
          image={targetImage}
          centerX={TARGET.x}
          centerY={TARGET.y}
          size={TARGET_IMAGE_SIZE}
        />
      ) : (
        <Man
          centerX={TARGET.x}
          centerY={TARGET.y}
          height={TARGET_HEIGHT}
          fill={BLUE}
        />
      )}
      <FittedText
        text={targetLabel}
        x={targetLabelX}
        centerY={TARGET.y}
        width={SAFE_RIGHT - targetLabelX}
        height={140}
        maxSize={34}
        weight={600}
        fill={INK}
      />

      {ROWS.slice(1).map((row) => (
        <g key={row}>
          <Man
            centerX={MAN_X}
            centerY={rowY(row)}
            height={ROW_HEIGHT}
            fill={BLUE}
          />
          <FittedText
            text={values[`guy${row + 1}` as OverrideKey].trim() || others}
            x={LABEL_X}
            centerY={rowY(row)}
            width={SAFE_RIGHT - LABEL_X}
            height={ROW_HEIGHT}
            maxSize={36}
            weight={600}
            fill={INK}
          />
        </g>
      ))}
    </>
  )
}
