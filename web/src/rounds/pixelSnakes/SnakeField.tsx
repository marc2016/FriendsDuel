import { memo } from 'react'
import type { Direction, PixelSnakesView } from '@/generated/messages'
import { PIXEL_SNAKES_PALETTE as P, snakeColour } from '@/looks/pixelSnakesPalette'
import { cn } from '@/lib/utils'
import type { GlidingSnake, Point } from '@/rounds/pixelSnakes/glide'
import { useWideScreen } from '@/lib/useWideScreen'
import { useGlide } from '@/rounds/pixelSnakes/useGlide'

type SnakeFieldProps = {
  view: PixelSnakesView
  /** The player whose snake gets a frame and is called "Du". */
  own?: string | null
  /** The player whose snake flashes after a crash. */
  crashed?: string
  className?: string
}

const UNIT = 6
const BODY = 5
const NAME_SIZE = 5
/** On a phone the whole field is small, so the names take more of it. */
const NAME_SIZE_ON_A_PHONE = 7
const LONGEST_NAME = 10

// Two eyes on a head of 6 × 6 units, at its front in the heading, from the middle of the head.
const EYES: Record<Direction, [number, number][]> = {
  UP: [
    [-2, -2],
    [1, -2],
  ],
  DOWN: [
    [-2, 1],
    [1, 1],
  ],
  LEFT: [
    [-2, -2],
    [-2, 1],
  ],
  RIGHT: [
    [1, -2],
    [1, 1],
  ],
}

/**
 * The whole field as one SVG with square places: a checkered floor, the coins and every snake with
 * its player's name, its head with pixel eyes looking ahead. The snakes glide evenly from place to
 * place. Nothing on it is round.
 */
export function SnakeField({ view, own, crashed, className }: SnakeFieldProps) {
  const { width, height } = view
  const { snakes, coins } = useGlide(view)
  const nameSize = useWideScreen() ? NAME_SIZE : NAME_SIZE_ON_A_PHONE
  // Before the start everyone looks for the own snake.
  const dimOthers = view.phase === 'countdown' && Boolean(own)
  return (
    <svg
      role="img"
      aria-label={`Spielfeld ${width} × ${height}`}
      viewBox={`-1 -1 ${width * UNIT + 2} ${height * UNIT + 2}`}
      shapeRendering="crispEdges"
      className={cn('block h-auto max-h-full w-full', className)}
      data-testid="snake-field"
    >
      <Floor width={width} height={height} />
      {coins.map((coin) => {
        const x = (coin % width) * UNIT
        const y = Math.floor(coin / width) * UNIT
        return (
          <g key={`coin-${coin}`} data-testid="coin">
            <rect x={x + 1} y={y + 1} width={4} height={4} fill={P.coin} />
            <rect x={x + 1} y={y + 1} width={2} height={1} fill={P.coinLight} />
            <rect x={x + 2} y={y + 4} width={3} height={1} fill={P.coinShadow} />
          </g>
        )
      })}
      {snakes.map((gliding) => {
        const { nickname } = gliding.snake
        return (
          <g
            key={nickname}
            data-testid={`snake-${nickname}`}
            data-length={gliding.snake.length}
            className={cn(nickname === crashed && 'animate-pulse')}
            opacity={dimOthers && nickname !== own ? 0.4 : undefined}
          >
            <Snake
              gliding={gliding}
              own={nickname === own}
              flashing={gliding.crashes || nickname === crashed}
            />
          </g>
        )
      })}
      {snakes.map((gliding) => (
        <Name
          key={gliding.snake.nickname}
          gliding={gliding}
          own={gliding.snake.nickname === own}
          width={width}
          size={nameSize}
          faint={dimOthers && gliding.snake.nickname !== own}
        />
      ))}
    </svg>
  )
}

const Floor = memo(function Floor({ width, height }: { width: number; height: number }) {
  return (
    <>
      <rect x={-1} y={-1} width={width * UNIT + 2} height={height * UNIT + 2} fill={P.wall} />
      <rect x={0} y={0} width={width * UNIT} height={height * UNIT} fill={P.floor} />
      {Array.from({ length: width * height }, (_, place) =>
        (place % width) % 2 === Math.floor(place / width) % 2 ? null : (
          <rect
            key={place}
            x={(place % width) * UNIT}
            y={Math.floor(place / width) * UNIT}
            width={UNIT}
            height={UNIT}
            fill={P.floorAlternate}
          />
        ),
      )}
    </>
  )
})

function Snake({
  gliding,
  own,
  flashing,
}: {
  gliding: GlidingSnake
  own: boolean
  flashing: boolean
}) {
  const colour = flashing ? P.crash : snakeColour(gliding.snake.colour)
  const head = gliding.line[0]
  const line = {
    d: pathOf(gliding.line),
    fill: 'none',
    strokeLinecap: 'square',
    strokeLinejoin: 'miter',
  } as const
  const headBox = (size: number) => ({
    x: head.x * UNIT - size / 2,
    y: head.y * UNIT - size / 2,
    width: size,
    height: size,
  })
  // The edges between two places move by less than a pixel, which crisp edges would round away.
  return (
    <g shapeRendering="geometricPrecision">
      {own && (
        <g data-testid="own-head">
          {/* The dark line in between keeps the frame visible around a white snake. */}
          <path {...line} stroke={P.ownFrame} strokeWidth={BODY + 3.2} />
          <rect {...headBox(UNIT + 3.2)} fill={P.ownFrame} />
          <path {...line} stroke={P.eye} strokeWidth={BODY + 1.2} />
          <rect {...headBox(UNIT + 1.2)} fill={P.eye} />
        </g>
      )}
      <path {...line} stroke={colour} strokeWidth={BODY} />
      <rect {...headBox(UNIT)} fill={colour} />
      {EYES[gliding.direction].map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={head.x * UNIT + x}
          y={head.y * UNIT + y}
          width={1}
          height={1}
          fill={P.eye}
        />
      ))}
    </g>
  )
}

function pathOf(line: Point[]) {
  return line.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x * UNIT} ${y * UNIT}`).join('')
}

/** The name beside the head, never on the places right ahead of it. */
function Name({
  gliding,
  own,
  width,
  size,
  faint,
}: {
  gliding: GlidingSnake
  own: boolean
  width: number
  size: number
  faint: boolean
}) {
  const { snake, line, direction } = gliding
  const head = line[0]
  const fieldWidth = width * UNIT
  const text = own ? 'Du' : shortened(snake.nickname)
  const half = (text.length * size * 0.6) / 2
  const x = head.x * UNIT
  const y = head.y * UNIT
  const above = y - UNIT / 2 - 1.5
  const below = y + UNIT / 2 + size
  const beside = x + UNIT / 2 + 1.5
  const place =
    direction === 'UP' || direction === 'DOWN'
      ? beside + 2 * half <= fieldWidth
        ? { x: beside, y: y + size / 3, textAnchor: 'start' as const }
        : { x: x - UNIT / 2 - 1.5, y: y + size / 3, textAnchor: 'end' as const }
      : {
          x: Math.min(Math.max(x, half), fieldWidth - half),
          y: above >= size ? above : below,
          textAnchor: 'middle' as const,
        }
  return (
    <text
      {...place}
      data-testid={`name-${snake.nickname}`}
      fontSize={size}
      fill={own ? P.ownFrame : snakeColour(snake.colour)}
      stroke={P.eye}
      strokeWidth={1.4}
      paintOrder="stroke"
      strokeLinejoin="miter"
      opacity={faint ? 0.4 : undefined}
      className="font-display"
    >
      {text}
    </text>
  )
}

function shortened(name: string) {
  return name.length > LONGEST_NAME ? `${name.slice(0, LONGEST_NAME - 1)}…` : name
}
