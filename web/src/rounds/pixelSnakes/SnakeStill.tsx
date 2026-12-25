import { useLook } from '@/looks/lookContext'
import { PIXEL_SNAKES_PALETTE as P, snakeColour } from '@/looks/pixelSnakesPalette'
import { WIDTH, type Point } from './arena/moves'

type StillSnake = { colour: string; line: Point[]; own?: boolean }

type SnakeStillProps = {
  width: number
  height: number
  snakes: StillSnake[]
  coins: Point[]
  className?: string
}

const FIELD = 28

/** A still picture of the arena, without the engine that the game itself needs. */
export function SnakeStill({ width, height, snakes, coins, className }: SnakeStillProps) {
  const soft = useLook() === 'animated'
  const round = soft ? FIELD / 5 : undefined
  const fields = Array.from(
    { length: Math.ceil(width / FIELD) * Math.ceil(height / FIELD) },
    (_, place) => ({
      column: place % Math.ceil(width / FIELD),
      row: Math.floor(place / Math.ceil(width / FIELD)),
    }),
  ).filter(({ column, row }) => (column + row) % 2 === 0)
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      data-testid="snake-still"
    >
      <rect width={width} height={height} rx={round} fill={P.floor} />
      {fields.map(({ column, row }) => (
        <rect
          key={`${column}-${row}`}
          x={column * FIELD}
          y={row * FIELD}
          width={FIELD}
          height={FIELD}
          rx={round}
          fill={P.floorAlternate}
        />
      ))}
      {coins.map(({ x, y }) => (
        <Dot key={`${x}-${y}`} x={x} y={y} size={10} colour={P.coin} soft={soft} />
      ))}
      {snakes.map((snake) => (
        <Snake key={snake.colour} {...snake} soft={soft} />
      ))}
    </svg>
  )
}

function Snake({ colour, line, own, soft }: StillSnake & { soft: boolean }) {
  const [head, neck] = line
  const heading = Math.atan2(head.y - neck.y, head.x - neck.x)
  const path = {
    d: line.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${y}`).join(''),
    fill: 'none',
    strokeLinecap: soft ? 'round' : 'square',
    strokeLinejoin: soft ? 'round' : 'miter',
  } as const
  return (
    <g>
      {own && <path {...path} stroke={P.ownFrame} strokeWidth={WIDTH + 6} />}
      <path {...path} stroke={P.eye} strokeWidth={WIDTH + 2.5} />
      <path {...path} stroke={snakeColour(colour)} strokeWidth={WIDTH} />
      <Dot {...head} size={WIDTH + 3} colour={snakeColour(colour)} soft={soft} />
      {[-1, 1].map((side) => {
        const x = head.x + Math.cos(heading) * 2.6 - Math.sin(heading) * 3.6 * side
        const y = head.y + Math.sin(heading) * 2.6 + Math.cos(heading) * 3.6 * side
        return (
          <g key={side}>
            <Dot x={x} y={y} size={5} colour={P.ownFrame} soft={soft} />
            <Dot x={x} y={y} size={3} colour={P.eye} soft={soft} />
          </g>
        )
      })}
    </g>
  )
}

function Dot({
  x,
  y,
  size,
  colour,
  soft,
}: Point & { size: number; colour: string; soft: boolean }) {
  return soft ? (
    <circle cx={x} cy={y} r={size / 2} fill={colour} />
  ) : (
    <rect x={x - size / 2} y={y - size / 2} width={size} height={size} fill={colour} />
  )
}
