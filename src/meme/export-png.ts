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

/** True only in an app installed from an iPhone's or iPad's Share menu. */
const isInstalledOnIos =
  "standalone" in navigator && navigator.standalone === true

/**
 * Saves the rendered meme as a PNG at the template's canvas size. Resolves to
 * false if the user closed the share sheet without saving.
 */
export async function downloadPng(svg: SVGSVGElement, template: MemeTemplate) {
  const blob = await renderPng(svg, template)
  const fileName = `${template.id}.png`

  // Download links are unreliable in installed iOS apps. The share sheet works
  // there, and it can save straight to Photos.
  if (isInstalledOnIos) {
    const files = [new File([blob], fileName, { type: "image/png" })]
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files })
        return true
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return false
        }
        throw error
      }
    }
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return true
}
