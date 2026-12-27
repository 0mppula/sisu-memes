import { MEME_FONT_FAMILY } from "./fonts"

// Sizes are chosen so that every part lands on whole pixels.
const WATERMARK_HEIGHT = 32

const INK = "#161616"
const OPACITY = 0.1

/** Space between all parts: logo, name, flags and the bar. */
const GAP = 6
const FONT_SIZE = 24
/** Width of "Sisu Memes" in Inter 800, measured as 6.016 × the font size. */
const NAME_WIDTH = Math.ceil(FONT_SIZE * 6.016)
const BAR_WIDTH = 2
/** A multiple of 22 keeps both flags and the Finnish cross on whole pixels. */
const FLAG_HEIGHT = 22
/** Official proportions: 18:11 for Finland and 3:2 for the EU. */
const FINLAND_WIDTH = (FLAG_HEIGHT * 18) / 11
const EU_WIDTH = (FLAG_HEIGHT * 3) / 2

const NAME_X = WATERMARK_HEIGHT + GAP
const FINLAND_X = NAME_X + NAME_WIDTH + GAP
const BAR_X = FINLAND_X + FINLAND_WIDTH + GAP
const EU_X = BAR_X + BAR_WIDTH + GAP
const WIDTH = EU_X + EU_WIDTH

/** Same drawing as public/favicon.svg, on its 32 × 32 grid. */
function Logo() {
  return (
    <g transform={`scale(${WATERMARK_HEIGHT / 32})`}>
      <rect width={32} height={32} rx={8} fill="#2b6fd6" />
      <path
        d="M7.5 10.5l6 2.5M24.5 10.5l-6 2.5M10.5 22.5h11"
        fill="none"
        stroke="#ffffff"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <circle cx={11.3} cy={16} r={1.7} fill="#ffffff" />
      <circle cx={20.7} cy={16} r={1.7} fill="#ffffff" />
    </g>
  )
}

/** The cross splits the flag 5:3:10 across and 4:3:4 down. */
function FinlandFlag() {
  const unit = FLAG_HEIGHT / 11
  return (
    <>
      <rect width={FINLAND_WIDTH} height={FLAG_HEIGHT} fill="#ffffff" />
      <path
        d={`M${5 * unit} 0h${3 * unit}v${FLAG_HEIGHT}h${-3 * unit}zM0 ${4 * unit}h${FINLAND_WIDTH}v${3 * unit}h${-FINLAND_WIDTH}z`}
        fill="#002f6c"
      />
      {/* Keeps the white corners visible on a white background. */}
      <rect
        x={0.5}
        y={0.5}
        width={FINLAND_WIDTH - 1}
        height={FLAG_HEIGHT - 1}
        fill="none"
        stroke="#161616"
        strokeOpacity={0.25}
      />
    </>
  )
}

/** Points of an upright five-pointed star. */
function starPoints(centerX: number, centerY: number, radius: number) {
  const innerRadius = radius * 0.382
  return Array.from({ length: 10 }, (_, index) => {
    const angle = (index * Math.PI) / 5
    const distance = index % 2 === 0 ? radius : innerRadius
    const x = centerX + Math.sin(angle) * distance
    const y = centerY - Math.cos(angle) * distance
    return `${x.toFixed(3)},${y.toFixed(3)}`
  }).join(" ")
}

/** Twelve stars, placed like the hours on a clock. */
const EU_STARS = Array.from({ length: 12 }, (_, hour) => {
  const angle = (hour * Math.PI) / 6
  return starPoints(
    EU_WIDTH / 2 + (Math.sin(angle) * FLAG_HEIGHT) / 3,
    FLAG_HEIGHT / 2 - (Math.cos(angle) * FLAG_HEIGHT) / 3,
    FLAG_HEIGHT / 18
  )
})

function EuFlag() {
  return (
    <>
      <rect width={EU_WIDTH} height={FLAG_HEIGHT} fill="#003399" />
      {EU_STARS.map((points) => (
        <polygon key={points} points={points} fill="#ffcc00" />
      ))}
    </>
  )
}

type WatermarkProps = {
  /** Right edge. */
  right: number
  /** Top edge. Keep it below the safe zone. */
  y: number
}

/** The app's logo and name, then the flags of Finland and the EU. */
export function Watermark({ right, y }: WatermarkProps) {
  const flagY = (WATERMARK_HEIGHT - FLAG_HEIGHT) / 2
  return (
    <g transform={`translate(${right - WIDTH} ${y})`} opacity={OPACITY}>
      <Logo />
      <text
        x={NAME_X}
        y={Math.round(WATERMARK_HEIGHT / 2 + FONT_SIZE * 0.36)}
        fill={INK}
        fontFamily={MEME_FONT_FAMILY}
        fontSize={FONT_SIZE}
        fontWeight={800}
        letterSpacing="0"
        textRendering="geometricPrecision"
      >
        Sisu Memes
      </text>
      <g transform={`translate(${FINLAND_X} ${flagY})`}>
        <FinlandFlag />
      </g>
      <rect
        x={BAR_X}
        y={flagY}
        width={BAR_WIDTH}
        height={FLAG_HEIGHT}
        fill={INK}
      />
      <g transform={`translate(${EU_X} ${flagY})`}>
        <EuFlag />
      </g>
    </g>
  )
}
