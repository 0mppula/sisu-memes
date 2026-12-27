import { use, type Ref } from "react"

import { memeFontsReady } from "./fonts"
import type { MemeTemplate, MemeValues } from "./types"

type MemeSvgProps = {
  template: MemeTemplate
  values: MemeValues
  ref?: Ref<SVGSVGElement>
}

/**
 * The one SVG used for the gallery, the preview and the PNG export. Suspends
 * until the fonts are ready, because text is measured while rendering.
 */
export function MemeSvg({ template, values, ref }: MemeSvgProps) {
  use(memeFontsReady)
  const { canvas, name, Component } = template

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${canvas.width} ${canvas.height}`}
      width="100%"
      height="100%"
      role="img"
      aria-label={name}
    >
      <Component values={values} />
    </svg>
  )
}
