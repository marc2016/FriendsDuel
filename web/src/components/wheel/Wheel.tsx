import type { RoundTypeView, WheelFieldView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { nameOfRoundType } from '@/rounds/roundTypes'

const SIZE = 600
const CENTRE = SIZE / 2
const RADIUS = 280
// The rim is drawn with straight steps, like everything in the Pixel look.
const STEPS_PER_FIELD = 6

const FIELD_FILLS = [
  'var(--team-red)',
  'var(--team-blue)',
  'var(--gold)',
  'var(--foreground)',
  'var(--team-red-soft)',
  'var(--team-blue-soft)',
]

type WheelProps = {
  fields: WheelFieldView[]
  roundTypes: RoundTypeView[]
  /** Degrees, clockwise. */
  rotation: number
  /** Position in the playlist of the field the wheel rests on, to highlight it. */
  landedPosition?: number
  className?: string
}

function pointAt(angle: number, radius: number): [number, number] {
  const radians = ((angle - 90) * Math.PI) / 180
  return [CENTRE + radius * Math.cos(radians), CENTRE + radius * Math.sin(radians)]
}

function labelOf(field: WheelFieldView, roundTypes: RoundTypeView[]): string {
  if (field.roundType === null) return '?'
  const name = nameOfRoundType(roundTypes, field.roundType)
  return name.length > 12 ? `${name.slice(0, 11)}…` : name
}

/** The wheel of fortune with one field per entry not played yet, in playlist order. */
export function Wheel({ fields, roundTypes, rotation, landedPosition, className }: WheelProps) {
  const count = Math.max(fields.length, 1)
  const span = 360 / count
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE + 40}`}
      role="img"
      aria-label={`Glücksrad mit ${fields.length} ${fields.length === 1 ? 'Feld' : 'Feldern'}`}
      className={cn('block h-auto w-full', className)}
      shapeRendering="crispEdges"
      data-testid="wheel"
    >
      <g
        transform={`translate(0 40) rotate(${rotation} ${CENTRE} ${CENTRE})`}
        data-rotation={rotation}
      >
        {fields.map((field, index) => {
          const start = index * span
          const rim = Array.from({ length: STEPS_PER_FIELD + 1 }, (_, step) =>
            pointAt(start + (span * step) / STEPS_PER_FIELD, RADIUS),
          )
          const d = `M${CENTRE} ${CENTRE}${rim.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('')}Z`
          const middle = start + span / 2
          const [labelX, labelY] = pointAt(middle, RADIUS * 0.62)
          const landed = field.position === landedPosition
          return (
            <g key={field.position} data-field={field.position} data-landed={landed || undefined}>
              <path
                d={d}
                fill={FIELD_FILLS[index % FIELD_FILLS.length]}
                stroke="var(--ink)"
                strokeWidth={6}
              />
              <text
                x={labelX}
                y={labelY}
                transform={`rotate(${middle - 90} ${labelX} ${labelY})`}
                textAnchor="middle"
                dominantBaseline="middle"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: field.roundType === null ? 64 : count > 8 ? 28 : 36,
                }}
                fill="var(--ink)"
              >
                {labelOf(field, roundTypes)}
              </text>
              {field.multiplier > 1 && (
                <text
                  x={pointAt(middle, RADIUS * 0.88)[0]}
                  y={pointAt(middle, RADIUS * 0.88)[1]}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 32 }}
                  fill="var(--ink)"
                >
                  ×{field.multiplier}
                </text>
              )}
            </g>
          )
        })}
        <rect x={CENTRE - 36} y={CENTRE - 36} width={72} height={72} fill="var(--ink)" />
        <rect x={CENTRE - 24} y={CENTRE - 24} width={48} height={48} fill="var(--gold)" />
      </g>
      {/* The pointer at the top, a stepped arrow. */}
      <path
        d={`M${CENTRE - 30} 0h60v20h-10v20h-10v20h-20v-20h-10v-20h-10z`}
        fill="var(--foreground)"
        stroke="var(--ink)"
        strokeWidth={4}
      />
    </svg>
  )
}
