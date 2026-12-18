import { cellsOf, LETTER_HEIGHT, pathOfCells } from '@/components/pixelFont'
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
    /** Middle of the lines, or their left edge with anchor start. */
    x: number
    /** Vertical middle of the lettering. */
    y: number
    /** Largest size of a pixel of the letters. */
    cell: number
    maxWidth: number
    anchor: 'middle' | 'start'
    /** Long names break into two lines at a space, so that a small card stays readable. */
    twoLines?: boolean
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
    band: { x: 20, y: 600, width: 560, height: 180 },
    lettering: { x: 300, y: 690, cell: 11, maxWidth: 520, anchor: 'middle' },
    mark: true,
    frame: 20,
  },
  card: {
    width: 600,
    height: 800,
    motif: 'portrait',
    band: { x: 30, y: 500, width: 540, height: 270 },
    lettering: { x: 300, y: 635, cell: 13, maxWidth: 510, anchor: 'middle', twoLines: true },
    mark: false,
    frame: 30,
  },
  wide: {
    width: 1600,
    height: 900,
    motif: 'wide',
    band: { x: 24, y: 640, width: 1076, height: 180 },
    lettering: { x: 70, y: 730, cell: 14, maxWidth: 980, anchor: 'start' },
    mark: true,
    frame: 24,
  },
}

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

type LetteringLine = {
  text: string
  cells: [number, number][]
  cell: number
  width: number
  x: number
  y: number
}

// Each line as cells of the pixel font, scaled to fit the width, and placed around the middle.
function letteringOf(name: string, lettering: Layout['lettering']): LetteringLine[] {
  const single = cellsOf(name)
  const fits = (width: number) => Math.min(lettering.cell, lettering.maxWidth / Math.max(width, 1))
  let lines = [name]
  if (lettering.twoLines && fits(single.width) < lettering.cell * 0.75) {
    lines = linesOf(name)
  }
  const shapes = lines.map(cellsOf)
  const cell = Math.min(...shapes.map((shape) => fits(shape.width)))
  const gap = 3
  const height = (shapes.length * LETTER_HEIGHT + (shapes.length - 1) * gap) * cell
  return shapes.map((shape, index) => ({
    text: lines[index],
    cells: shape.cells,
    cell,
    width: shape.width * cell,
    x: lettering.anchor === 'middle' ? lettering.x - (shape.width * cell) / 2 : lettering.x,
    y: lettering.y - height / 2 + index * (LETTER_HEIGHT + gap) * cell,
  }))
}

// A one-cell contour around the letters, so they stand out on every motif.
function grown(cells: [number, number][]): [number, number][] {
  const seen = new Set<string>()
  const around: [number, number][] = []
  for (const [x, y] of cells) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const key = `${x + dx},${y + dy}`
        if (!seen.has(key)) {
          seen.add(key)
          around.push([x + dx, y + dy])
        }
      }
    }
  }
  return around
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
  const lines = letteringOf(name.toUpperCase(), lettering)
  const markCell = form === 'wide' ? 4 : 3.2
  const mark = cellsOf('FRIENDSDUEL')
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
      <rect
        x={band.x}
        y={band.y}
        width={band.width}
        height={band.height}
        fill="var(--cover-band)"
        opacity={0.88}
      />
      <rect x={band.x} y={band.y} width={band.width} height={8} fill="var(--cover-frame-light)" />
      {layout.mark && (
        <g data-series-mark="FRIENDSDUEL" transform={`translate(${frame + 16} ${frame + 16})`}>
          <rect
            width={(mark.width + 4) * markCell}
            height={(LETTER_HEIGHT + 2) * markCell}
            fill="var(--cover-mark-plate)"
          />
          <path
            transform={`translate(${2 * markCell} 0)`}
            fill="var(--cover-mark)"
            d={pathOfCells(mark.cells, markCell)}
          />
        </g>
      )}
      <g data-lettering={name}>
        {lines.map((line, index) => (
          <g
            key={index}
            data-line={line.text}
            data-left={line.x}
            data-right={line.x + line.width}
            transform={`translate(${line.x} ${line.y})`}
          >
            <path fill="var(--cover-outline)" d={pathOfCells(grown(line.cells), line.cell)} />
            <path fill="var(--cover-lettering)" d={pathOfCells(line.cells, line.cell)} />
          </g>
        ))}
      </g>
    </svg>
  )
}
