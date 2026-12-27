import type { ImageValue } from "./types"

/** Size and pan of an image that always covers a `size` × `size` crop. */
export function getCropLayout(image: ImageValue, size: number) {
  const scale = (size / Math.min(image.width, image.height)) * image.zoom
  const width = image.width * scale
  const height = image.height * scale
  /** How far the image can move from the center before a gap would show. */
  const maxX = (width - size) / 2
  const maxY = (height - size) / 2
  return {
    width,
    height,
    maxX,
    maxY,
    offsetX: image.x * maxX,
    offsetY: image.y * maxY,
  }
}
