import { useId } from 'react'
import { cn } from '@/lib/utils'
import { CREST_STARS, shieldOutline, type CrestShape, type Point } from './pixelCrest'

// The FriendsDuel crest in Trickfilm: the shapes of the pixel crest as smooth, plump bodies, lit from
// the top left like a toy in a 3D animated film. Shield, medal, banner and stars keep their places;
// nothing has a black contour, every part has a soft highlight on top and a gentle shade below.

// One cell of the pixel crest is this many units here; the pixel crest is 64 cells wide.
const UNIT = 200 / 60
const SHIFT_X = -(64 * UNIT - 200) / 2
const WIDTH = 64 * UNIT
const HEIGHT = 66 * UNIT
const MEDAL = { x: 100, y: 118 }
const BANNER = { top: 50 * UNIT, height: 11 * UNIT }

const path = (points: Point[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`

function starPoints(x: number, y: number, size: number): Point[] {
  return Array.from({ length: 10 }, (_, corner) => {
    const radius = corner % 2 === 0 ? size : size * 0.5
    const angle = (Math.PI / 5) * corner - Math.PI / 2
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)]
  })
}

function octagon(radius: number): Point[] {
  return Array.from({ length: 8 }, (_, corner) => {
    const angle = (Math.PI / 4) * corner + Math.PI / 8
    return [MEDAL.x + radius * Math.cos(angle), MEDAL.y + radius * Math.sin(angle)]
  })
}

function bannerPath() {
  const { top, height } = BANNER
  const middle = top + height / 2
  const notch = 4 * UNIT
  const left = SHIFT_X + UNIT
  const right = SHIFT_X + WIDTH - UNIT
  return path([
    [left, top],
    [right, top],
    [right - notch, middle],
    [right, top + height],
    [left, top + height],
    [left + notch, middle],
  ])
}

// The letters of the crest as soft, round strokes on a box 12 units high, so the crest holds no text
// of its own: its name is the label of the whole image.
const LETTERS: Record<string, { width: number; d: string }> = {
  V: { width: 8, d: 'M0 0L4 12L8 0' },
  S: { width: 8, d: 'M8 2Q8 0 4 0Q0 0 0 3Q0 6 4 6Q8 6 8 9Q8 12 4 12Q0 12 0 10' },
  F: { width: 7, d: 'M7 0L0 0L0 12M0 6L5 6' },
  R: { width: 8, d: 'M0 12L0 0L4 0Q8 0 8 3.5Q8 7 4 7L0 7M4 7L8 12' },
  I: { width: 0, d: 'M0 0L0 12' },
  E: { width: 7, d: 'M7 0L0 0L0 12L7 12M0 6L5 6' },
  N: { width: 8, d: 'M0 12L0 0L8 12L8 0' },
  D: { width: 8, d: 'M0 0L0 12L3 12Q8 12 8 6Q8 0 3 0Z' },
  U: { width: 8, d: 'M0 0L0 8Q0 12 4 12Q8 12 8 8L8 0' },
  L: { width: 7, d: 'M0 0L0 12L7 12' },
}
const LETTER_GAP = 4.5

function StrokeWord({ text, x, y, height, colour, weight }: StrokeWordProps) {
  const letters = [...text].map((letter) => LETTERS[letter])
  const width = letters.reduce((sum, { width }) => sum + width, 0) + LETTER_GAP * (text.length - 1)
  const scale = height / 12
  let left = 0
  return (
    <g
      transform={`translate(${x - (width * scale) / 2} ${y - height / 2}) scale(${scale})`}
      fill="none"
      stroke={colour}
      strokeWidth={weight / scale}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {letters.map(({ width: letterWidth, d }, place) => {
        const at = left
        left += letterWidth + LETTER_GAP
        return <path key={place} d={d} transform={`translate(${at} 0)`} />
      })}
    </g>
  )
}

type StrokeWordProps = {
  text: string
  x: number
  y: number
  height: number
  colour: string
  weight: number
}

type SoftCrestProps = { shape: CrestShape; className?: string }

export function SoftCrest({ shape, className }: SoftCrestProps) {
  const id = useId().replaceAll(':', '')
  const ref = (name: string) => `url(#${id}-${name})`
  const field = path(shieldOutline(10))
  return (
    <svg
      role="img"
      aria-label="FriendsDuel"
      data-crest="soft"
      viewBox={`${SHIFT_X - 6} -4 ${WIDTH + 12} ${HEIGHT + 14}`}
      className={cn('h-[2.6em] w-auto overflow-visible motion-safe:animate-soft-float', className)}
    >
      <defs>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="color-mix(in srgb, var(--gold) 35%, white)" />
          <stop offset="0.45" stopColor="var(--gold)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--gold) 70%, black)" />
        </linearGradient>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="var(--team-red-soft)" />
          <stop offset="0.5" stopColor="var(--team-red)" />
          <stop offset="1" stopColor="var(--team-red-plate)" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="var(--team-blue-soft)" />
          <stop offset="0.5" stopColor="var(--team-blue)" />
          <stop offset="1" stopColor="var(--team-blue-plate)" />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.3" cy="0.15" r="0.6">
          <stop offset="0" stopColor="white" stopOpacity="0.55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-ink`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--panel)" />
          <stop offset="1" stopColor="var(--ink)" />
        </linearGradient>
        <clipPath id={`${id}-field`}>
          <path d={field} />
        </clipPath>
        <filter id={`${id}-depth`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="5"
            floodColor="var(--ink)"
            floodOpacity="0.45"
          />
        </filter>
      </defs>

      <g filter={ref('depth')}>
        <g data-testid="crest-shield">
          <path
            d={path(shieldOutline(0))}
            fill={ref('gold')}
            stroke="var(--gold)"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <g clipPath={ref('field')}>
            <rect x="0" y="0" width="100" height={HEIGHT} fill={ref('red')} />
            <rect x="100" y="0" width="100" height={HEIGHT} fill={ref('blue')} />
            <rect x="94" y="0" width="12" height={HEIGHT} fill={ref('gold')} />
            <path d={field} fill={ref('shine')} />
          </g>
        </g>

        <g data-testid="crest-medal">
          <path
            d={path(octagon(36))}
            fill={ref('gold')}
            stroke="var(--gold)"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d={path(octagon(26))}
            fill={ref('ink')}
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <StrokeWord
            text="VS"
            x={MEDAL.x}
            y={MEDAL.y}
            height={20}
            colour="var(--show-number)"
            weight={5}
          />
        </g>

        {shape === 'full' && (
          <g data-testid="crest-banner">
            <path
              d={bannerPath()}
              fill={ref('gold')}
              stroke="var(--gold)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <StrokeWord
              text="FRIENDSDUEL"
              x={100}
              y={BANNER.top + BANNER.height / 2}
              height={15}
              colour="var(--ink)"
              weight={3.6}
            />
          </g>
        )}

        {CREST_STARS.map(({ x, y, size }) => (
          <path
            key={x}
            data-testid="crest-star"
            d={path(starPoints(x * UNIT + SHIFT_X, y * UNIT, size * UNIT))}
            fill={ref('gold')}
            stroke="var(--show-number)"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </svg>
  )
}
