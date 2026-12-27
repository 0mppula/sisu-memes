import latin600 from "@fontsource/inter/files/inter-latin-600-normal.woff2?url"
import latin800 from "@fontsource/inter/files/inter-latin-800-normal.woff2?url"
import latinExt600 from "@fontsource/inter/files/inter-latin-ext-600-normal.woff2?url"
import latinExt800 from "@fontsource/inter/files/inter-latin-ext-800-normal.woff2?url"

/** Font weights that are bundled and embedded in exports. */
export type MemeFontWeight = 600 | 800

const FAMILY = "Meme Inter"

/** The fallbacks cover scripts and emoji that the bundled files don't have. */
export const MEME_FONT_FAMILY = `"${FAMILY}", Arial, sans-serif`

const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"
const LATIN_EXT =
  "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0305-0307, U+030A-0328, U+032A-036F, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"

const FACES: { url: string; weight: MemeFontWeight; unicodeRange: string }[] = [
  { url: latin600, weight: 600, unicodeRange: LATIN },
  { url: latinExt600, weight: 600, unicodeRange: LATIN_EXT },
  { url: latin800, weight: 800, unicodeRange: LATIN },
  { url: latinExt800, weight: 800, unicodeRange: LATIN_EXT },
]

async function loadFonts() {
  await Promise.all(
    FACES.map(async ({ url, weight, unicodeRange }) => {
      const face = new FontFace(FAMILY, `url("${url}") format("woff2")`, {
        weight: String(weight),
        unicodeRange,
      })
      document.fonts.add(await face.load())
    })
  )
}

/**
 * Resolves once the meme fonts can be measured and drawn. If they fail to
 * load, the preview still renders with the fallback font.
 */
export const memeFontsReady: Promise<void> = loadFonts().catch((error) => {
  console.error("Could not load the meme fonts", error)
})

async function toDataUrl(url: string) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Could not load font: ${response.status}`)
  const blob = await response.blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** @font-face rules with the font files inlined, for the exported SVG. */
export async function getEmbeddedFontCss() {
  const rules = await Promise.all(
    FACES.map(
      async ({ url, weight, unicodeRange }) =>
        `@font-face{font-family:"${FAMILY}";font-weight:${weight};src:url("${await toDataUrl(url)}") format("woff2");unicode-range:${unicodeRange}}`
    )
  )
  return rules.join("")
}
