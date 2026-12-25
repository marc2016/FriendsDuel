import type { BombColour } from '@/generated/messages'
import { useLook } from '@/looks/lookContext'
import { COLOUR_FILLS, COLOUR_STROKES } from '@/rounds/confettiBomb/bombColours'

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

const MIDDLE_PART = PARTS / 2
const SOFT_MARKS: Partial<Record<BombColour, { dash: string; width: number; className: string }>> =
  {
    BLUE: { dash: '4 21', width: 2.5, className: 'stroke-bomb-snow' },
    YELLOW: { dash: '10 10', width: THICKNESS, className: 'stroke-ink/60' },
    GREEN: { dash: '5 45', width: THICKNESS, className: 'stroke-ink/60' },
  }

/** The same wire as one swinging line with round ends. */
function SoftWire({ colour, place, cut }: { colour: BombColour; place: number; cut: boolean }) {
  const line = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, step) => {
      const part = from + step
      const swing = Math.sin((part / PARTS) * Math.PI * 2 + place * 1.7)
      return `${step ? 'L' : 'M'}${part * PART_WIDTH} ${(HEIGHT / 2 + swing * 4).toFixed(2)}`
    }).join('')
  const path = cut ? line(0, MIDDLE_PART - 3) + line(MIDDLE_PART + 3, PARTS) : line(0, PARTS)
  const marks = SOFT_MARKS[colour]
  return (
    <svg
      viewBox={`0 0 ${PARTS * PART_WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-[1.6em] w-full fill-none"
    >
      <path d={path} strokeWidth={THICKNESS + 4} strokeLinecap="round" className="stroke-ink" />
      <path
        d={path}
        strokeWidth={THICKNESS}
        strokeLinecap="round"
        className={COLOUR_STROKES[colour]}
      />
      {marks && (
        <path
          d={path}
          strokeWidth={marks.width}
          strokeDasharray={marks.dash}
          className={marks.className}
        />
      )}
    </svg>
  )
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
  if (useLook() === 'animated') return <SoftWire colour={colour} place={place} cut={cut} />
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
