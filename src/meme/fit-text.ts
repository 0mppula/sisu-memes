import { MEME_FONT_FAMILY, type MemeFontWeight } from "./fonts"

export const LINE_HEIGHT = 1.2

export type FitOptions = {
  text: string
  width: number
  height: number
  maxSize: number
  minSize?: number
  weight: MemeFontWeight
}

export type FittedText = { lines: string[]; fontSize: number; height: number }

const MEASURE_SIZE = 100
/** Allows for small differences between measured and drawn text. */
const SAFETY = 1.02

let context: CanvasRenderingContext2D | null = null
const widths = new Map<string, number>()

/** Text width at a font size of 1px. Call only after memeFontsReady. */
function unitWidth(text: string, weight: MemeFontWeight) {
  const key = `${weight}|${text}`
  const cached = widths.get(key)
  if (cached !== undefined) return cached
  context ??= document.createElement("canvas").getContext("2d")!
  context.font = `${weight} ${MEASURE_SIZE}px ${MEME_FONT_FAMILY}`
  const width = (context.measureText(text).width / MEASURE_SIZE) * SAFETY
  if (widths.size > 5000) widths.clear()
  widths.set(key, width)
  return width
}

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
const graphemes = (text: string) =>
  Array.from(segmenter.segment(text), (part) => part.segment)

/**
 * Wraps text to a width given in multiples of the font size. Returns null if
 * a word is too wide and `breakWords` is off.
 */
function wrap(
  text: string,
  maxWidth: number,
  weight: MemeFontWeight,
  breakWords: boolean
): string[] | null {
  const lines: string[] = []
  for (const paragraph of text.trim().split("\n")) {
    let line = ""
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word
      if (unitWidth(candidate, weight) <= maxWidth) {
        line = candidate
        continue
      }
      if (line) lines.push(line)
      line = word
      if (unitWidth(word, weight) <= maxWidth) continue
      if (!breakWords) return null
      line = ""
      for (const char of graphemes(word)) {
        if (line && unitWidth(line + char, weight) > maxWidth) {
          lines.push(line)
          line = ""
        }
        line += char
      }
    }
    lines.push(line)
  }
  return lines
}

/**
 * Finds the largest font size at which the text fits the box. Words are only
 * split when keeping them whole would need less than half of `maxSize`. Text
 * that doesn't fit even at `minSize` is cut with an ellipsis, so the result
 * never exceeds the box.
 */
export function fitText({
  text,
  width,
  height,
  maxSize,
  minSize = 10,
  weight,
}: FitOptions): FittedText {
  const attempt = (fontSize: number, breakWords: boolean) => {
    const lines = wrap(text, width / fontSize, weight, breakWords)
    const blockHeight = (lines?.length ?? 0) * fontSize * LINE_HEIGHT
    return lines && blockHeight <= height
      ? { lines, fontSize, height: blockHeight }
      : null
  }

  for (let size = maxSize; size >= maxSize / 2; size--) {
    const fitted = attempt(size, false)
    if (fitted) return fitted
  }
  for (let size = maxSize; size >= minSize; size--) {
    const fitted = attempt(size, true)
    if (fitted) return fitted
  }

  const maxLines = Math.max(1, Math.floor(height / (minSize * LINE_HEIGHT)))
  const maxWidth = width / minSize
  const lines = wrap(text, maxWidth, weight, true)!.slice(0, maxLines)
  const last = graphemes(lines[maxLines - 1])
  while (last.length && unitWidth(`${last.join("")}…`, weight) > maxWidth) {
    last.pop()
  }
  lines[maxLines - 1] = `${last.join("").trimEnd()}…`
  return {
    lines,
    fontSize: minSize,
    height: lines.length * minSize * LINE_HEIGHT,
  }
}
