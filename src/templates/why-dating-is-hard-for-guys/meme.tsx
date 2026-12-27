import { CroppedImage } from "@/meme/cropped-image"
import { FittedText } from "@/meme/fitted-text"
import { REELS_CANVAS, REELS_SAFE_ZONE } from "@/meme/formats"
import type { ImageValue } from "@/meme/types"
import { WATERMARK_HEIGHT, Watermark } from "@/meme/watermark"

import { Arrow, type Point } from "./arrow"
import { Man, PICTOGRAM_RATIO, Woman } from "./pictograms"

export type OverrideKey = `guy${2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`

export type DatingValues = {
  title: string
  targetLabel: string
  showTargetLabel: boolean
  targetImage: ImageValue | null
  lastImage: ImageValue | null
  showLastLabel: boolean
  others: string
} & Record<OverrideKey, string>

const BACKGROUND = "#ffffff"
const INK = "#161616"
const PINK = "#e8559a"
const BLUE = "#2b6fd6"

const ROWS = Array.from({ length: 10 }, (_, index) => index)

const SAFE_RIGHT = REELS_SAFE_ZONE.x + REELS_SAFE_ZONE.width
const SAFE_BOTTOM = REELS_SAFE_ZONE.y + REELS_SAFE_ZONE.height
const WATERMARK_Y = SAFE_BOTTOM - WATERMARK_HEIGHT
/** Everything except the watermark stays above this line. */
const CONTENT_BOTTOM = WATERMARK_Y - 18

const WOMAN_X = 110
const MAN_X = 600
const LABEL_X = 670
/** Height of the row figures and labels. */
const ROW_HEIGHT = 64

const FIRST_ROW_Y = 430
const LAST_ROW_Y = CONTENT_BOTTOM - ROW_HEIGHT / 2
const rowY = (row: number) =>
  FIRST_ROW_Y + (row / 9) * (LAST_ROW_Y - FIRST_ROW_Y)

const ARROW_START_X = WOMAN_X + 36
/** Uploaded pictures start here, just below the title's box. */
const PICTURE_TOP = 350
/** Space between a picture and the figure next to it in the column. */
const PICTURE_GAP = 20

type TargetLayout = {
  center: Point
  /** Height of the figure, or width and height of the picture. */
  size: number
  labelX: number
  labelHeight: number
  /** Distance from the target's center to the arrow tips. */
  tipDistance: Point
  /** Tips run from the target's upper left (row 1) to its lower edge (row 9). */
  firstTipAngle: number
  lastTipAngle: number
  /** Vertical center of the second man. The rest are spread out below him. */
  secondManY: number
}

const FIGURE_LAYOUT: TargetLayout = {
  center: { x: MAN_X, y: rowY(0) },
  size: 132,
  labelX: LABEL_X,
  labelHeight: 140,
  // The figure is narrow, so tips come in closer from the side.
  tipDistance: { x: 72, y: 83 },
  firstTipAngle: 206,
  lastTipAngle: 113,
  secondManY: rowY(1),
}

function pictureLayout(
  size: number,
  centerX: number,
  lastTipAngle: number
): TargetLayout {
  return {
    center: { x: centerX, y: PICTURE_TOP + size / 2 },
    size,
    labelX: centerX + size / 2 + 20,
    labelHeight: size,
    tipDistance: { x: size / 2 + 13, y: size / 2 + 13 },
    firstTipAngle: 206,
    lastTipAngle,
    secondManY: PICTURE_TOP + size + PICTURE_GAP + ROW_HEIGHT / 2,
  }
}

/** Leaves room for the label on the right. */
const PICTURE_LAYOUT = pictureLayout(280, 610, 113)
/** Fills the label's space too. Tips stay left of the men below. */
const PICTURE_ONLY_LAYOUT = pictureLayout(372, 690, 133)
/** Smaller, so the men still fit when the last one has a picture too. */
const PICTURE_ONLY_COMPACT_LAYOUT = pictureLayout(300, 655, 133)

/** The last man's picture sits on the bottom edge of the content. */
const LAST_PICTURE_SIZE = 180
/** Used without a label, if the top man has no picture that needs the room. */
const LAST_PICTURE_ONLY_SIZE = 260

function targetTip(
  row: number,
  layout: TargetLayout,
  crop?: ImageValue["crop"]
): Point {
  const { center, tipDistance, firstTipAngle, lastTipAngle } = layout
  const degrees = firstTipAngle + (row / 8) * (lastTipAngle - firstTipAngle)
  const cos = Math.cos((degrees * Math.PI) / 180)
  const sin = Math.sin((degrees * Math.PI) / 180)
  // Project onto a square outline so tips don't land on the image's corner.
  const stretch =
    crop === "square" ? 1 / Math.max(Math.abs(cos), Math.abs(sin)) : 1
  return {
    x: center.x + cos * tipDistance.x * stretch,
    y: center.y + sin * tipDistance.y * stretch,
  }
}

export function DatingMeme({ values }: { values: DatingValues }) {
  const { title, targetLabel, targetImage, lastImage, others } = values
  const hasLabel = values.showTargetLabel && targetLabel.trim() !== ""
  const pictureOnlyLayout = lastImage
    ? PICTURE_ONLY_COMPACT_LAYOUT
    : PICTURE_ONLY_LAYOUT
  const imageLayout = hasLabel ? PICTURE_LAYOUT : pictureOnlyLayout
  const layout = targetImage ? imageLayout : FIGURE_LAYOUT

  const lastPictureSize =
    values.showLastLabel || targetImage
      ? LAST_PICTURE_SIZE
      : LAST_PICTURE_ONLY_SIZE
  const lastManY = lastImage ? CONTENT_BOTTOM - lastPictureSize / 2 : rowY(9)
  /** Spreads out the women so the last one is level with the last man. */
  const womanY = (row: number) => rowY(0) + (row / 9) * (lastManY - rowY(0))
  const lastManWidth = lastImage
    ? lastPictureSize
    : ROW_HEIGHT * PICTOGRAM_RATIO
  /** Spreads out the men evenly, down to the last figure in the column. */
  const lastFigure = lastImage
    ? {
        row: 8,
        y: CONTENT_BOTTOM - lastPictureSize - PICTURE_GAP - ROW_HEIGHT / 2,
      }
    : { row: 9, y: rowY(9) }
  const manY = (row: number) =>
    row === 9
      ? lastManY
      : layout.secondManY +
        ((row - 1) / (lastFigure.row - 1)) * (lastFigure.y - layout.secondManY)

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
          centerY={womanY(row)}
          height={ROW_HEIGHT}
          fill={PINK}
        />
      ))}

      {ROWS.slice(0, 9).map((row) => (
        <Arrow
          key={row}
          from={{ x: ARROW_START_X, y: womanY(row) }}
          to={targetTip(row, layout, targetImage?.crop)}
          color={INK}
        />
      ))}
      <Arrow
        from={{ x: ARROW_START_X, y: lastManY }}
        to={{ x: MAN_X - lastManWidth / 2 - 14, y: lastManY }}
        color={INK}
      />

      {targetImage ? (
        <CroppedImage
          image={targetImage}
          centerX={layout.center.x}
          centerY={layout.center.y}
          size={layout.size}
        />
      ) : (
        <Man
          centerX={layout.center.x}
          centerY={layout.center.y}
          height={layout.size}
          fill={BLUE}
        />
      )}
      {hasLabel && (
        <FittedText
          text={targetLabel}
          x={layout.labelX}
          centerY={layout.center.y}
          width={SAFE_RIGHT - layout.labelX}
          height={layout.labelHeight}
          maxSize={34}
          weight={600}
          fill={INK}
        />
      )}

      {ROWS.slice(1).map((row) => {
        const picture = row === 9 ? lastImage : null
        const labelX = picture ? MAN_X + lastPictureSize / 2 + 20 : LABEL_X
        return (
          <g key={row}>
            {picture ? (
              <CroppedImage
                image={picture}
                centerX={MAN_X}
                centerY={manY(row)}
                size={lastPictureSize}
              />
            ) : (
              <Man
                centerX={MAN_X}
                centerY={manY(row)}
                height={ROW_HEIGHT}
                fill={BLUE}
              />
            )}
            {(row < 9 || values.showLastLabel) && (
              <FittedText
                text={values[`guy${row + 1}` as OverrideKey].trim() || others}
                x={labelX}
                centerY={manY(row)}
                width={SAFE_RIGHT - labelX}
                height={picture ? lastPictureSize : ROW_HEIGHT}
                maxSize={36}
                weight={600}
                fill={INK}
              />
            )}
          </g>
        )
      })}

      <Watermark
        centerX={REELS_SAFE_ZONE.x + REELS_SAFE_ZONE.width / 2}
        y={WATERMARK_Y}
      />
    </>
  )
}
