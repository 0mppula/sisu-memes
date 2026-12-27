import { useRef } from "react"

import { CroppedImage } from "@/meme/cropped-image"
import { getCropLayout } from "@/meme/crop"
import type { ImageValue } from "@/meme/types"

const SIZE = 144
const KEY_STEP = 4

const ARROW_KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
}

const clamp = (value: number) => Math.min(1, Math.max(-1, value))

type ImagePositionerProps = {
  value: ImageValue
  onChange: (value: ImageValue) => void
}

/** Shows the crop and lets you drag the image (or use arrow keys) inside it. */
export function ImagePositioner({ value, onChange }: ImagePositionerProps) {
  const drag = useRef<{ x: number; y: number; from: ImageValue } | null>(null)

  function move(from: ImageValue, dx: number, dy: number) {
    const { maxX, maxY } = getCropLayout(from, SIZE)
    onChange({
      ...from,
      x: maxX > 0 ? clamp(from.x + dx / maxX) : from.x,
      y: maxY > 0 ? clamp(from.y + dy / maxY) : from.y,
    })
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <div
        role="group"
        tabIndex={0}
        aria-label="Image position. Drag, or use the arrow keys."
        className="cursor-grab touch-none rounded-md bg-muted outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
        onMouseDown={(event) => {
          // Stops Safari from selecting page text while dragging. This also
          // cancels focus, so set it by hand.
          event.preventDefault()
          event.currentTarget.focus({ preventScroll: true })
        }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { x: event.clientX, y: event.clientY, from: value }
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const { x, y, from } = drag.current
          move(from, event.clientX - x, event.clientY - y)
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(event) => {
          const step = ARROW_KEYS[event.key]
          if (!step) return
          event.preventDefault()
          move(value, ...step)
        }}
      >
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <CroppedImage
            image={value}
            centerX={SIZE / 2}
            centerY={SIZE / 2}
            size={SIZE}
          />
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">Drag to reposition</p>
    </div>
  )
}
