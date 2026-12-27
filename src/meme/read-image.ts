import type { ImageValue } from "./types"

const MAX_FILE_SIZE = 25 * 1024 * 1024
/** Uploads are scaled down to this so typing and exporting stay fast. */
const MAX_SIDE = 1200

/** Reads an uploaded file into a data URL. Throws a user-readable error. */
export async function readImage(file: File): Promise<ImageValue> {
  if (!file.type.startsWith("image/")) {
    throw new Error("That file isn't an image.")
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("That image is too large. The limit is 25 MB.")
  }

  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    try {
      await img.decode()
    } catch {
      throw new Error("Your browser can't open that image. Try a PNG or JPG.")
    }

    const scale = Math.min(
      1,
      MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight)
    )
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    canvas
      .getContext("2d")!
      .drawImage(img, 0, 0, canvas.width, canvas.height)

    // JPEG has no transparency, so everything else is kept as PNG.
    const type = file.type === "image/jpeg" ? "image/jpeg" : "image/png"
    return {
      src: canvas.toDataURL(type, 0.92),
      width: canvas.width,
      height: canvas.height,
      zoom: 1,
      x: 0,
      y: 0,
      crop: "circle",
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}
