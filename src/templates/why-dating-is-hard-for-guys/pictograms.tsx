type PictogramProps = {
  centerX: number
  centerY: number
  height: number
  fill: string
}

/** Both pictograms are drawn on a 100 × 200 grid. */
export const PICTOGRAM_RATIO = 100 / 200

const MALE_BODY =
  "M28 41H72A20 20 0 0 1 92 61V112A8 8 0 0 1 76 112V67H72V190A10 10 0 0 1 52 190V122H48V190A10 10 0 0 1 28 190V67H24V112A8 8 0 0 1 8 112V61A20 20 0 0 1 28 41Z"

const FEMALE_BODY =
  "M35 41H65C74 41 79.5 45 82 53L99 108A7 7 0 0 1 85.6 112.2L71 66H69.5L88 142H70V192A8 8 0 0 1 54 192V142H46V192A8 8 0 0 1 30 192V142H12L30.5 66H29L14.4 112.2A7 7 0 0 1 1 108L18 53C20.5 45 26 41 35 41Z"

function Pictogram({
  body,
  centerX,
  centerY,
  height,
  fill,
}: PictogramProps & { body: string }) {
  const scale = height / 200
  return (
    <g
      transform={`translate(${centerX - 50 * scale} ${centerY - height / 2}) scale(${scale})`}
      fill={fill}
    >
      <circle cx={50} cy={18} r={18} />
      <path d={body} />
    </g>
  )
}

export function Man(props: PictogramProps) {
  return <Pictogram body={MALE_BODY} {...props} />
}

export function Woman(props: PictogramProps) {
  return <Pictogram body={FEMALE_BODY} {...props} />
}
