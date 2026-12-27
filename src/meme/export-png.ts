import { getEmbeddedFontCss, memeFontsReady } from "./fonts"
import type { MemeTemplate } from "./types"

async function renderPng(svg: SVGSVGElement, { canvas: size }: MemeTemplate) {
  await memeFontsReady

  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttribute("width", String(size.width))
  copy.setAttribute("height", String(size.height))
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style")
  style.textContent = await getEmbeddedFontCss()
  copy.prepend(style)

  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(copy)], {
      type: "image/svg+xml",
    })
  )
  try {
    const img = new Image(size.width, size.height)
    img.src = url
    await img.decode()

    const canvas = document.createElement("canvas")
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext("2d")!
    context.drawImage(img, 0, 0, size.width, size.height)
    // Safari can skip embedded fonts and images on the first draw, so give it
    // a moment and draw again.
    await new Promise((resolve) => setTimeout(resolve, 150))
    context.clearRect(0, 0, size.width, size.height)
    context.drawImage(img, 0, 0, size.width, size.height)

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("Could not create the PNG")),
        "image/png"
      )
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Saves the rendered meme as a PNG at the template's canvas size. */
export async function downloadPng(svg: SVGSVGElement, template: MemeTemplate) {
  const url = URL.createObjectURL(await renderPng(svg, template))
  const link = document.createElement("a")
  link.href = url
  link.download = `${template.id}.png`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
