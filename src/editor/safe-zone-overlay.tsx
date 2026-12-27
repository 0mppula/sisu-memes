import type { MemeTemplate } from "@/meme/types"

/**
 * Shades everything outside the template's safe zones. This is a separate SVG
 * on top of the meme, so it can never end up in the export.
 */
export function SafeZoneOverlay({ template }: { template: MemeTemplate }) {
  const { canvas, safeZones } = template

  return (
    <svg
      viewBox={`0 0 ${canvas.width} ${canvas.height}`}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden
    >
      <mask id="outside-safe-zones">
        <rect width={canvas.width} height={canvas.height} fill="white" />
        {safeZones.map((zone) => (
          <rect
            key={zone.label}
            x={zone.x}
            y={zone.y}
            width={zone.width}
            height={zone.height}
            fill="black"
          />
        ))}
      </mask>
      <rect
        width={canvas.width}
        height={canvas.height}
        fill="#dc2626"
        fillOpacity={0.25}
        mask="url(#outside-safe-zones)"
      />
      {safeZones.map((zone) => (
        <g key={zone.label}>
          <rect
            x={zone.x}
            y={zone.y}
            width={zone.width}
            height={zone.height}
            fill="none"
            stroke="#dc2626"
            strokeWidth={4}
            strokeDasharray="16 12"
          />
          <text
            x={zone.x}
            y={zone.y - 16}
            fill="#991b1b"
            fontSize={30}
            fontWeight={600}
          >
            {zone.label}
          </text>
        </g>
      ))}
    </svg>
  )
}
