import { LINE_HEIGHT, fitText, type FitOptions } from "./fit-text"
import { MEME_FONT_FAMILY } from "./fonts"

type FittedTextProps = FitOptions & {
  /** Left edge of the box, or its center when `anchor` is "middle". */
  x: number
  /** Vertical center of the text block. */
  centerY: number
  /** Moves the block down if it would otherwise start above this line. */
  minTop?: number
  anchor?: "start" | "middle"
  fill: string
}

/** SVG text that wraps and shrinks to stay inside its box. */
export function FittedText({
  x,
  centerY,
  minTop = -Infinity,
  anchor = "start",
  fill,
  ...options
}: FittedTextProps) {
  const { lines, fontSize, height } = fitText(options)
  const lineHeight = fontSize * LINE_HEIGHT
  const top = Math.max(minTop, centerY - height / 2)
  // Puts the middle of the capital letters on the middle of the line.
  const firstBaseline = top + lineHeight / 2 + fontSize * 0.36

  return (
    <text
      fill={fill}
      fontFamily={MEME_FONT_FAMILY}
      fontSize={fontSize}
      fontWeight={options.weight}
      letterSpacing="0"
      textAnchor={anchor}
      textRendering="geometricPrecision"
    >
      {lines.map((line, index) => (
        <tspan key={index} x={x} y={firstBaseline + index * lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  )
}
