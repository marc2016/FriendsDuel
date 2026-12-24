import type { DrawnLayer, Run } from '@/avatar/pixel/pixelFigure'

// Trickfilm draws the same figures as Pixel, part by part and in the same colours, but as soft,
// round bodies lit from the top left, like the figures of a 3D animated film. The pixels of a body
// part melt into one rounded shape (blurred, then cut back at half its opacity), its outline takes
// the colour of the part, and a light from the top left gives it a highlight and a soft shade.
// Small details such as eyes, mouth, freckles, glasses and the pattern of a top stay sharp and
// become round dots, so a face keeps its expression.

const OUTLINE = 'var(--figure-outline)'
const DETAIL = /(face|mouth|grille|top|extra-(FRECKLES|GLASSES|SUNGLASSES))$/
const SHADOW = /shadow$/

export type SoftLayerKind = 'shadow' | 'detail' | 'body'

export function softKindOf(testId: string): SoftLayerKind {
  if (SHADOW.test(testId)) return 'shadow'
  if (DETAIL.test(testId)) return 'detail'
  return 'body'
}

// The colour that covers most of a part, outline left aside.
export function mainFillOf(runs: Run[]): string | undefined {
  const areas = new Map<string, number>()
  for (const { fill, width, height } of runs) {
    if (fill !== OUTLINE) areas.set(fill, (areas.get(fill) ?? 0) + width * height)
  }
  return [...areas].sort(([, a], [, b]) => b - a)[0]?.[0]
}

// A body part without its dark outline: the outline pixels take the main colour of the part, so
// the rounded shape keeps the size of the pixel part.
export function withoutOutline(runs: Run[]): Run[] {
  const main = mainFillOf(runs)
  return main === undefined
    ? runs
    : runs.map((run) => (run.fill === OUTLINE ? { ...run, fill: main } : run))
}

export function SoftFigureFilters({ id }: { id: string }) {
  return (
    <defs>
      <filter
        id={`${id}-body`}
        x="-20%"
        y="-20%"
        width="140%"
        height="140%"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.95" result="blurred" />
        <feComponentTransfer in="blurred" result="round">
          <feFuncA type="linear" slope="14" intercept="-6" />
        </feComponentTransfer>
        <feGaussianBlur in="round" stdDeviation="1.4" result="bump" />
        <feDiffuseLighting
          in="bump"
          surfaceScale="2.5"
          diffuseConstant="0.9"
          lightingColor="white"
          result="diffuse"
        >
          <feDistantLight azimuth="225" elevation="55" />
        </feDiffuseLighting>
        <feComposite
          in="round"
          in2="diffuse"
          operator="arithmetic"
          k1="0.75"
          k2="0.35"
          k3="0"
          k4="0"
          result="lit"
        />
        <feSpecularLighting
          in="bump"
          surfaceScale="2.5"
          specularConstant="0.55"
          specularExponent="16"
          lightingColor="white"
          result="shine"
        >
          <feDistantLight azimuth="225" elevation="45" />
        </feSpecularLighting>
        <feComposite in="shine" in2="round" operator="in" result="shineOnBody" />
        <feComposite in="shineOnBody" in2="lit" operator="arithmetic" k2="1" k3="1" />
      </filter>
      <filter id={`${id}-shadow`} x="-30%" y="-100%" width="160%" height="300%">
        <feGaussianBlur stdDeviation="0.8" />
      </filter>
    </defs>
  )
}

function Rects({ runs, round }: { runs: Run[]; round?: boolean }) {
  return runs.map(({ x, y, width, height, fill }) => (
    <rect
      key={`${x},${y}`}
      x={x}
      y={y}
      width={width}
      height={height}
      rx={round ? Math.min(width, height) / 2 : undefined}
      fill={fill}
    />
  ))
}

function SoftShadow({ runs, filter }: { runs: Run[]; filter: string }) {
  if (runs.length === 0) return null
  const left = Math.min(...runs.map(({ x }) => x))
  const right = Math.max(...runs.map(({ x, width }) => x + width))
  const top = Math.min(...runs.map(({ y }) => y))
  const bottom = Math.max(...runs.map(({ y, height }) => y + height))
  return (
    <ellipse
      cx={(left + right) / 2}
      cy={(top + bottom) / 2}
      rx={(right - left) / 2}
      ry={Math.max(1, (bottom - top) / 2)}
      fill="var(--figure-shadow)"
      filter={`url(#${filter})`}
    />
  )
}

// The layers of a figure in Trickfilm, from back to front, each in a group named like its part.
export function SoftLayers({ layers, id }: { layers: DrawnLayer[]; id: string }) {
  return layers.map(({ testId, runs }, place) => {
    const kind = softKindOf(testId)
    return (
      <g
        key={`${testId}-${place}`}
        data-testid={testId}
        data-soft={kind}
        filter={kind === 'body' ? `url(#${id}-body)` : undefined}
      >
        {kind === 'shadow' ? (
          <SoftShadow runs={runs} filter={`${id}-shadow`} />
        ) : kind === 'body' ? (
          <Rects runs={withoutOutline(runs)} />
        ) : (
          <Rects runs={runs} round />
        )}
      </g>
    )
  })
}
