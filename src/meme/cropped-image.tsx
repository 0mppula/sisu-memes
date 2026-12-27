import { useId } from "react"

import { getCropLayout } from "./crop"
import type { ImageValue } from "./types"

type CroppedImageProps = {
  image: ImageValue
  centerX: number
  centerY: number
  size: number
}

/** An uploaded image drawn in its circle or square crop. */
export function CroppedImage({
  image,
  centerX,
  centerY,
  size,
}: CroppedImageProps) {
  const clipId = useId()
  const { width, height, offsetX, offsetY } = getCropLayout(image, size)

  return (
    <>
      <clipPath id={clipId}>
        <rect
          x={centerX - size / 2}
          y={centerY - size / 2}
          width={size}
          height={size}
          rx={image.crop === "circle" ? size / 2 : 0}
        />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <image
          href={image.src}
          x={centerX - width / 2 + offsetX}
          y={centerY - height / 2 + offsetY}
          width={width}
          height={height}
          preserveAspectRatio="none"
        />
      </g>
    </>
  )
}
