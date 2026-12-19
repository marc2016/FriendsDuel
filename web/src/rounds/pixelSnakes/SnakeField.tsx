import type { Direction, PixelSnakesView } from '@/generated/messages'
import { PIXEL_SNAKES_PALETTE as P, snakeColour } from '@/looks/pixelSnakesPalette'
import { cn } from '@/lib/utils'

type SnakeFieldProps = {
  view: PixelSnakesView
  /** The player whose head gets a frame. */
  own?: string | null
  /** The player whose snake flashes after a crash. */
  crashed?: string
  className?: string
}

// Two eyes on a head place of 6 × 6 units, at its front in the heading.
const EYES: Record<Direction, [number, number][]> = {
  UP: [
    [1, 1],
    [4, 1],
  ],
  DOWN: [
    [1, 4],
    [4, 4],
  ],
  LEFT: [
    [1, 1],
    [1, 4],
  ],
  RIGHT: [
    [4, 1],
    [4, 4],
  ],
}

const UNIT = 6

/**
 * The whole field as one SVG with square places: a checkered floor, the coins and every snake,
 * its head with pixel eyes looking ahead. Nothing on it is round.
 */
export function SnakeField({ view, own, crashed, className }: SnakeFieldProps) {
  const { width, height } = view
  const at = (place: number) => ({
    x: (place % width) * UNIT,
    y: Math.floor(place / width) * UNIT,
  })
  return (
    <svg
      role="img"
      aria-label={`Spielfeld ${width} × ${height}`}
      viewBox={`-1 -1 ${width * UNIT + 2} ${height * UNIT + 2}`}
      shapeRendering="crispEdges"
      className={cn('block h-auto max-h-full w-full', className)}
      data-testid="snake-field"
    >
      <rect x={-1} y={-1} width={width * UNIT + 2} height={height * UNIT + 2} fill={P.wall} />
      <rect x={0} y={0} width={width * UNIT} height={height * UNIT} fill={P.floor} />
      {Array.from({ length: width * height }, (_, place) =>
        (place % width) % 2 === Math.floor(place / width) % 2 ? null : (
          <rect key={place} {...at(place)} width={UNIT} height={UNIT} fill={P.floorAlternate} />
        ),
      )}
      {view.coins.map((coin) => {
        const { x, y } = at(coin)
        return (
          <g key={`coin-${coin}`} data-testid="coin">
            <rect x={x + 1} y={y + 1} width={4} height={4} fill={P.coin} />
            <rect x={x + 1} y={y + 1} width={2} height={1} fill={P.coinLight} />
            <rect x={x + 2} y={y + 4} width={3} height={1} fill={P.coinShadow} />
          </g>
        )
      })}
      {view.snakes.map((snake) => {
        const colour = snakeColour(snake.colour)
        const flashing = snake.nickname === crashed
        return (
          <g
            key={snake.nickname}
            data-testid={`snake-${snake.nickname}`}
            data-length={snake.length}
            className={cn(flashing && 'animate-pulse')}
          >
            {snake.cells.map((cell, index) => {
              const { x, y } = at(cell)
              return (
                <rect
                  key={`${cell}-${index}`}
                  x={x + (index === 0 ? 0 : 0.5)}
                  y={y + (index === 0 ? 0 : 0.5)}
                  width={index === 0 ? UNIT : UNIT - 1}
                  height={index === 0 ? UNIT : UNIT - 1}
                  fill={flashing ? P.crash : colour}
                />
              )
            })}
            {snake.cells.length > 0 && (
              <Head
                {...at(snake.cells[0])}
                direction={snake.direction}
                own={snake.nickname === own}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Head({
  x,
  y,
  direction,
  own,
}: {
  x: number
  y: number
  direction: Direction
  own: boolean
}) {
  return (
    <>
      {EYES[direction].map(([ex, ey]) => (
        <rect key={`${ex}-${ey}`} x={x + ex} y={y + ey} width={1} height={1} fill={P.eye} />
      ))}
      {own && (
        <rect
          data-testid="own-head"
          x={x - 1}
          y={y - 1}
          width={UNIT + 2}
          height={UNIT + 2}
          fill="none"
          stroke={P.ownFrame}
          strokeWidth={0.8}
        />
      )}
    </>
  )
}
