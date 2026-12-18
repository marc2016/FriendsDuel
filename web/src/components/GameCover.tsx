import { cn } from '@/lib/utils'

export type CoverForm = 'portrait' | 'card' | 'wide'

const MOTIFS = import.meta.glob<string>('../rounds/*/cover/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** The motif of a round type in one form as a data address, or undefined if it has none. */
export function motifOf(roundType: string, form: 'portrait' | 'wide'): string | undefined {
  const source = MOTIFS[`../rounds/${roundType}/cover/${form}.svg`]
  return source === undefined
    ? undefined
    : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
}

type Layout = {
  width: number
  height: number
  motif: 'portrait' | 'wide'
  band: { x: number; y: number; width: number; height: number }
  lettering: {
    x: number
    y: number
    size: number
    maxWidth: number
    anchor: 'middle' | 'start'
    /** Long names break into two lines at a space, so that a small card stays readable. */
    twoLines?: { size: number; y: number; gap: number }
  }
  mark: boolean
  frame: number
}

// Units of the SVG view box. Every cover of one form shares this layout.
const LAYOUTS: Record<CoverForm, Layout> = {
  portrait: {
    width: 600,
    height: 800,
    motif: 'portrait',
    band: { x: 0, y: 600, width: 600, height: 200 },
    lettering: { x: 300, y: 724, size: 60, maxWidth: 520, anchor: 'middle' },
    mark: true,
    frame: 20,
  },
  card: {
    width: 600,
    height: 800,
    motif: 'portrait',
    band: { x: 0, y: 500, width: 600, height: 300 },
    lettering: {
      x: 300,
      y: 660,
      size: 120,
      maxWidth: 540,
      anchor: 'middle',
      twoLines: { size: 104, y: 600, gap: 124 },
    },
    mark: false,
    frame: 30,
  },
  wide: {
    width: 1600,
    height: 900,
    motif: 'wide',
    band: { x: 0, y: 640, width: 1100, height: 180 },
    lettering: { x: 80, y: 760, size: 84, maxWidth: 960, anchor: 'start' },
    mark: true,
    frame: 24,
  },
}

// Press Start 2P draws every letter one em wide; this decides when to squeeze.
const LETTER_WIDTH = 1

/** Splits a name at the space that gives the most even two lines. */
export function linesOf(name: string): string[] {
  const words = name.split(' ')
  if (words.length < 2) return [name]
  let best = [name]
  let longest = Infinity
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const length = Math.max(...lines.map((line) => line.length))
    if (length < longest) {
      longest = length
      best = lines
    }
  }
  return best
}

type GameCoverProps = {
  roundType: string
  name: string
  form: CoverForm
  /** Set where the name stands next to the cover as text, so screen readers skip the picture. */
  decorative?: boolean
  className?: string
}

/**
 * The cover of a game: the motif of its round type from rounds/<id>/cover/ in the shared frame,
 * with the name as lettering on a band and the series mark FRIENDSDUEL.
 */
export function GameCover({ roundType, name, form, decorative, className }: GameCoverProps) {
  const layout = LAYOUTS[form]
  const motif = motifOf(roundType, layout.motif)
  const { lettering, band, frame } = layout
  const lettered = name.toUpperCase()
  const split =
    lettering.twoLines !== undefined &&
    lettered.length * lettering.size * LETTER_WIDTH > lettering.maxWidth
      ? linesOf(lettered)
      : [lettered]
  const lines = split
  const { size, y, gap } =
    lines.length > 1 && lettering.twoLines
      ? lettering.twoLines
      : { size: lettering.size, y: lettering.y, gap: 0 }
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className={cn('block h-auto w-full', className)}
      shapeRendering="crispEdges"
      data-cover={form}
      data-round-type={roundType}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name })}
    >
      <rect width={layout.width} height={layout.height} fill="var(--cover-empty)" />
      {motif && (
        <image
          href={motif}
          width={layout.width}
          height={layout.height}
          preserveAspectRatio="xMidYMid slice"
          data-motif
        />
      )}
      <rect
        x={band.x}
        y={band.y}
        width={band.width}
        height={band.height}
        fill="var(--cover-band)"
        opacity={0.88}
      />
      <rect x={band.x} y={band.y} width={band.width} height={8} fill="var(--cover-frame-light)" />
      <g data-lettering>
        {lines.map((line, index) => (
          <text
            key={index}
            x={lettering.x}
            y={y + index * gap}
            fontSize={size}
            textAnchor={lettering.anchor}
            dominantBaseline="middle"
            fontFamily="'Press Start 2P', monospace"
            fill="var(--cover-lettering)"
            stroke="var(--cover-outline)"
            strokeWidth={size / 6}
            paintOrder="stroke"
            {...(line.length * size * LETTER_WIDTH > lettering.maxWidth
              ? { textLength: lettering.maxWidth, lengthAdjust: 'spacingAndGlyphs' }
              : {})}
          >
            {line}
          </text>
        ))}
      </g>
      {layout.mark && (
        <g data-series-mark>
          <rect
            x={frame + 16}
            y={frame + 16}
            width={form === 'wide' ? 330 : 260}
            height={form === 'wide' ? 56 : 46}
            fill="var(--cover-mark-plate)"
          />
          <text
            x={frame + 16 + (form === 'wide' ? 165 : 130)}
            y={frame + 16 + (form === 'wide' ? 30 : 25)}
            fontSize={form === 'wide' ? 26 : 21}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="'Press Start 2P', monospace"
            fill="var(--cover-mark)"
            textLength={form === 'wide' ? 290 : 230}
            lengthAdjust="spacingAndGlyphs"
          >
            FRIENDSDUEL
          </text>
        </g>
      )}
      {/* Frame with square corners and a lighter top-left edge, like the panels of the look. */}
      <path
        fill="var(--cover-frame)"
        fillRule="evenodd"
        d={`M0 0H${layout.width}V${layout.height}H0Z M${frame} ${frame}V${layout.height - frame}H${layout.width - frame}V${frame}Z`}
      />
      <path
        fill="var(--cover-frame-light)"
        d={`M0 0H${layout.width}V${frame / 2}H${frame / 2}V${layout.height}H0Z`}
      />
    </svg>
  )
}
