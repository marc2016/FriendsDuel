import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { SoftCrest } from '@/components/crest/SoftCrest'
import {
  CREST_GRID_WIDTH,
  crestHeight,
  crestLayers,
  type CrestLayer,
  type CrestShape,
} from '@/components/crest/pixelCrest'

// The tones of the crest, taken from the look.
const TONES: Record<string, string> = {
  g: 'var(--gold)',
  h: 'color-mix(in srgb, var(--gold) 45%, white)',
  l: 'color-mix(in srgb, var(--gold) 72%, black)',
  r: 'var(--team-red)',
  R: 'var(--team-red-soft)',
  b: 'var(--team-blue)',
  B: 'var(--team-blue-soft)',
  i: 'var(--outline)',
}

// The hard shadow lies this many cells to the right and below.
const SHADOW_OFFSET = 2
const STAR_TWINKLE_STEP_SECONDS = 0.9

type Run = { x: number; y: number; width: number; tone: string }

// Neighbouring cells of one tone in a row become one rect.
function runsOf(rows: string[], tone: (cell: string) => string | undefined): Run[] {
  const runs: Run[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const fill = tone(row[x])
      let width = 1
      while (x + width < row.length && tone(row[x + width]) === fill) width++
      if (fill) runs.push({ x, y, width, tone: fill })
      x += width
    }
  })
  return runs
}

function Cells({ runs }: { runs: Run[] }) {
  return runs.map(({ x, y, width, tone }) => (
    <rect key={`${x},${y}`} x={x} y={y} width={width} height={1} fill={tone} />
  ))
}

function drawingOf(shape: CrestShape) {
  const layers = crestLayers(shape)
  const silhouette = layers[0].rows.map((_, y) =>
    Array.from({ length: CREST_GRID_WIDTH }, (_, x) =>
      layers.some((layer) => layer.rows[y][x] !== '.') ? '#' : '.',
    ).join(''),
  )
  return {
    shadow: runsOf(silhouette, (cell) => (cell === '#' ? 'var(--outline)' : undefined)),
    parts: layers.map((layer: CrestLayer) => ({
      part: layer.part,
      runs: runsOf(layer.rows, (cell) => TONES[cell]),
    })),
  }
}

const DRAWINGS: Record<CrestShape, ReturnType<typeof drawingOf>> = {
  full: drawingOf('full'),
  compact: drawingOf('compact'),
}

const TEST_IDS = {
  shield: 'crest-shield',
  medal: 'crest-medal',
  banner: 'crest-banner',
  star: 'crest-star',
} as const

type LogoProps = {
  shape?: CrestShape
  className?: string
}

// The crest of FriendsDuel. In Pixel every cell is a whole rect on the grid, nothing is round;
// Trickfilm draws the same crest smooth and lit.
export function Logo({ shape = 'full', className }: LogoProps) {
  const soft = useLook() === 'animated'
  if (soft) {
    return <SoftCrest shape={shape} className={className} />
  }
  return <PixelCrest shape={shape} className={className} />
}

function PixelCrest({ shape = 'full', className }: LogoProps) {
  const { shadow, parts } = DRAWINGS[shape]
  let star = 0
  return (
    <svg
      role="img"
      aria-label="FriendsDuel"
      viewBox={`0 0 ${CREST_GRID_WIDTH + SHADOW_OFFSET} ${crestHeight(shape) + SHADOW_OFFSET}`}
      shapeRendering="crispEdges"
      className={cn('h-[2.6em] w-auto overflow-visible motion-safe:animate-logo-float', className)}
    >
      <g
        data-testid="crest-shadow"
        transform={`translate(${SHADOW_OFFSET} ${SHADOW_OFFSET})`}
        opacity="0.6"
      >
        <Cells runs={shadow} />
      </g>
      {parts.map(({ part, runs }, index) => {
        const twinkle = part === 'star'
        const place = twinkle ? star++ : 0
        return (
          <g
            key={index}
            data-testid={TEST_IDS[part]}
            className={twinkle ? 'motion-safe:animate-star-twinkle' : undefined}
            style={
              twinkle ? { animationDelay: `${-place * STAR_TWINKLE_STEP_SECONDS}s` } : undefined
            }
          >
            <Cells runs={runs} />
          </g>
        )
      })}
    </svg>
  )
}
