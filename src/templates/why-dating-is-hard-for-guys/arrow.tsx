export type Point = { x: number; y: number }

const HEAD_LENGTH = 20
const HEAD_WIDTH = 14

/** A straight arrow whose tip is exactly at `to`. */
export function Arrow({
  from,
  to,
  color,
}: {
  from: Point
  to: Point
  color: string
}) {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const ux = (to.x - from.x) / length
  const uy = (to.y - from.y) / length
  const base = { x: to.x - ux * HEAD_LENGTH, y: to.y - uy * HEAD_LENGTH }
  const sideX = (-uy * HEAD_WIDTH) / 2
  const sideY = (ux * HEAD_WIDTH) / 2

  return (
    <g fill={color}>
      <line
        x1={from.x}
        y1={from.y}
        x2={base.x + ux}
        y2={base.y + uy}
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <polygon
        points={`${to.x},${to.y} ${base.x + sideX},${base.y + sideY} ${base.x - sideX},${base.y - sideY}`}
      />
    </g>
  )
}
