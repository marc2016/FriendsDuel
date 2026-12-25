import { memo } from 'react'
import type { Direction, PixelSnakesView } from '@/generated/messages'
import { PIXEL_SNAKES_PALETTE as P, snakeColour } from '@/looks/pixelSnakesPalette'
import { useLook } from '@/looks/lookContext'
import { cn } from '@/lib/utils'
import type { GlidingSnake, Point } from '@/rounds/pixelSnakes/glide'
import { useWideScreen } from '@/lib/useWideScreen'
import { softLine } from '@/rounds/pixelSnakes/softLine'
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

// In Trickfilm: how round the wall and the places are, and where the eyes sit on the head, ahead of
// its middle and to both sides.
const WALL_ROUND = 3
const PLACE_ROUND = 2
const EYE_AHEAD = 0.9
const EYE_ASIDE = 1.45

const AHEAD: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
}

/**
 * The whole field as one SVG with square places: a checkered floor, the coins and every snake with
 * its player's name, its head with pixel eyes looking ahead. The snakes glide evenly from place to
 * place. In the Pixel look nothing on it is round, in Trickfilm everything is.
 */
export function SnakeField({ view, own, crashed, className }: SnakeFieldProps) {
  const { width, height } = view
  const { snakes, coins } = useGlide(view)
  const soft = useLook() === 'animated'
  const nameSize = useWideScreen() ? NAME_SIZE : NAME_SIZE_ON_A_PHONE
  // Before the start everyone looks for the own snake.
  const dimOthers = view.phase === 'countdown' && Boolean(own)
  return (
    <svg
      role="img"
      aria-label={`Spielfeld ${width} × ${height}`}
      viewBox={`-1 -1 ${width * UNIT + 2} ${height * UNIT + 2}`}
      shapeRendering={soft ? undefined : 'crispEdges'}
      className={cn('block h-auto max-h-full w-full', className)}
      data-testid="snake-field"
    >
      <Floor width={width} height={height} soft={soft} />
      {coins.map((coin) => {
        const x = (coin % width) * UNIT
        const y = Math.floor(coin / width) * UNIT
        return <Coin key={`coin-${coin}`} x={x} y={y} soft={soft} />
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
              soft={soft}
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
          soft={soft}
          faint={dimOthers && gliding.snake.nickname !== own}
        />
      ))}
    </svg>
  )
}

const Floor = memo(function Floor({
  width,
  height,
  soft,
}: {
  width: number
  height: number
  soft: boolean
}) {
  const placeRound = soft ? PLACE_ROUND : undefined
  return (
    <>
      <rect
        x={-1}
        y={-1}
        width={width * UNIT + 2}
        height={height * UNIT + 2}
        rx={soft ? WALL_ROUND : undefined}
        fill={P.wall}
      />
      <rect
        x={0}
        y={0}
        width={width * UNIT}
        height={height * UNIT}
        rx={placeRound}
        fill={P.floor}
      />
      {Array.from({ length: width * height }, (_, place) =>
        (place % width) % 2 === Math.floor(place / width) % 2 ? null : (
          <rect
            key={place}
            x={(place % width) * UNIT}
            y={Math.floor(place / width) * UNIT}
            width={UNIT}
            height={UNIT}
            rx={placeRound}
            fill={P.floorAlternate}
          />
        ),
      )}
    </>
  )
})

function Coin({ x, y, soft }: { x: number; y: number; soft: boolean }) {
  if (soft) {
    const middle = { cx: x + UNIT / 2, cy: y + UNIT / 2 }
    return (
      <g data-testid="coin">
        <circle {...middle} r={2.3} fill={P.coinShadow} />
        <circle {...middle} cy={middle.cy - 0.3} r={2} fill={P.coin} />
        <circle cx={middle.cx - 0.6} cy={middle.cy - 1} r={0.65} fill={P.coinLight} />
      </g>
    )
  }
  return (
    <g data-testid="coin">
      <rect x={x + 1} y={y + 1} width={4} height={4} fill={P.coin} />
      <rect x={x + 1} y={y + 1} width={2} height={1} fill={P.coinLight} />
      <rect x={x + 2} y={y + 4} width={3} height={1} fill={P.coinShadow} />
    </g>
  )
}

function Snake({
  gliding,
  own,
  soft,
  flashing,
}: {
  gliding: GlidingSnake
  own: boolean
  soft: boolean
  flashing: boolean
}) {
  const colour = flashing ? P.crash : snakeColour(gliding.snake.colour)
  const head = { x: gliding.line[0].x * UNIT, y: gliding.line[0].y * UNIT }
  const points = gliding.line.map(({ x, y }) => ({ x: x * UNIT, y: y * UNIT }))
  const line = {
    d: soft ? softLine(points) : pathOf(points),
    fill: 'none',
    strokeLinecap: soft ? 'round' : 'square',
    strokeLinejoin: soft ? 'round' : 'miter',
  } as const
  const headShape = (size: number, fill: string) =>
    soft ? (
      <circle cx={head.x} cy={head.y} r={size / 2 + 0.3} fill={fill} />
    ) : (
      <rect x={head.x - size / 2} y={head.y - size / 2} width={size} height={size} fill={fill} />
    )
  // The edges between two places move by less than a pixel, which crisp edges would round away.
  return (
    <g shapeRendering={soft ? undefined : 'geometricPrecision'}>
      {own && (
        <g data-testid="own-head">
          {/* The dark line in between keeps the frame visible around a white snake. */}
          <path {...line} stroke={P.ownFrame} strokeWidth={BODY + 3.2} />
          {headShape(UNIT + 3.2, P.ownFrame)}
          <path {...line} stroke={P.eye} strokeWidth={BODY + 1.2} />
          {headShape(UNIT + 1.2, P.eye)}
        </g>
      )}
      <path {...line} stroke={colour} strokeWidth={BODY} />
      {headShape(UNIT, colour)}
      {soft ? (
        <SoftEyes head={head} direction={gliding.direction} />
      ) : (
        EYES[gliding.direction].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={head.x + x} y={head.y + y} width={1} height={1} fill={P.eye} />
        ))
      )}
    </g>
  )
}

/** Two big round eyes that look where the snake goes. */
function SoftEyes({ head, direction }: { head: Point; direction: Direction }) {
  const ahead = AHEAD[direction]
  return [-EYE_ASIDE, EYE_ASIDE].map((aside) => {
    const x = head.x + ahead.x * EYE_AHEAD - ahead.y * aside
    const y = head.y + ahead.y * EYE_AHEAD + ahead.x * aside
    return (
      <g key={aside}>
        <circle cx={x} cy={y} r={1.25} fill={P.ownFrame} />
        <circle cx={x + ahead.x * 0.4} cy={y + ahead.y * 0.4} r={0.75} fill={P.eye} />
      </g>
    )
  })
}

function pathOf(line: Point[]) {
  return line.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${y}`).join('')
}

/** The name beside the head, never on the places right ahead of it. */
function Name({
  gliding,
  own,
  width,
  size,
  soft,
  faint,
}: {
  gliding: GlidingSnake
  own: boolean
  width: number
  size: number
  soft: boolean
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
      strokeLinejoin={soft ? 'round' : 'miter'}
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
