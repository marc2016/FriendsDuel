import type { BombColour } from '@/generated/messages'
import { COLOUR_FILLS } from '@/rounds/confettiBomb/bombColours'

const PARTS = 40
const PART_WIDTH = 5
const THICKNESS = 6
const HEIGHT = 24

/** Where the middle of a wire hangs at one of its parts, in whole pixels. */
function sagAt(part: number, place: number) {
  const swing = Math.sin((part / PARTS) * Math.PI * 2 + place * 1.7)
  return Math.round(HEIGHT / 2 - THICKNESS / 2 + swing * 4)
}

/** Marks on some wires, so that they differ without their colour too. */
function isMarked(colour: BombColour, part: number) {
  switch (colour) {
    case 'BLUE':
      return part % 5 === 2
    case 'YELLOW':
      return part % 4 < 2
    case 'GREEN':
      return part % 10 < 1
    default:
      return false
  }
}

export function BombWire({
  colour,
  place,
  cut = false,
}: {
  colour: BombColour
  place: number
  cut?: boolean
}) {
  return (
    <svg
      viewBox={`0 0 ${PARTS * PART_WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="h-[1.6em] w-full"
    >
      {Array.from({ length: PARTS }, (_, part) => {
        if (cut && part >= PARTS / 2 - 2 && part < PARTS / 2 + 2) return null
        const x = part * PART_WIDTH
        const y = sagAt(part, place)
        return (
          <g key={part}>
            <rect x={x} y={y - 2} width={PART_WIDTH} height={THICKNESS + 4} className="fill-ink" />
            <rect
              x={x}
              y={y}
              width={PART_WIDTH}
              height={THICKNESS}
              className={COLOUR_FILLS[colour]}
            />
            {isMarked(colour, part) && (
              <rect
                x={x}
                y={y + (colour === 'BLUE' ? 2 : 0)}
                width={PART_WIDTH}
                height={colour === 'BLUE' ? 2 : THICKNESS}
                className={colour === 'BLUE' ? 'fill-bomb-snow' : 'fill-ink/60'}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
