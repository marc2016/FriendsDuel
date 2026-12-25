import type { Direction, PixelSnakesView, SnakeView } from '@/generated/messages'
import type { Point } from '@/rounds/pixelSnakes/glide'

export const OPPOSITE: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
}

const STEP: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
}

/** Where the stick points: the direction to go and the side it leans to a little, if any. */
export type Held = { to: Direction; lean: Direction | null }

/** The other axis must be this much stronger to take over, so a thumb near a diagonal is calm. */
const TAKES_OVER = 1.3

/** From this share of the main axis on, the stick leans to a side. */
const LEANS = 0.2

/** The direction of a stick, null in its middle. `before` is what it pointed to until now. */
export function heldDirection({ x, y }: Point, before: Held | null): Held | null {
  if (x === 0 && y === 0) {
    return null
  }
  const alongX: Direction = x < 0 ? 'LEFT' : 'RIGHT'
  const alongY: Direction = y < 0 ? 'UP' : 'DOWN'
  const wasAlongX = before ? STEP[before.to].x !== 0 : Math.abs(x) >= Math.abs(y)
  const staysOnAxis = wasAlongX
    ? Math.abs(y) <= Math.abs(x) * TAKES_OVER
    : Math.abs(x) <= Math.abs(y) * TAKES_OVER
  const isAlongX = wasAlongX === staysOnAxis
  const [main, side] = isAlongX ? [x, y] : [y, x]
  const leans = Math.abs(side) >= Math.abs(main) * LEANS
  return isAlongX
    ? { to: alongX, lean: leans ? alongY : null }
    : { to: alongY, lean: leans ? alongX : null }
}

/**
 * The turns that bring a snake heading `heading` to where the stick points. A snake cannot turn
 * back into itself, so for that it goes one place aside first: to the side the stick leans to, or
 * else to one with room.
 */
export function turnsTo(
  held: Held,
  heading: Direction,
  view: PixelSnakesView,
  own: SnakeView,
): Direction[] {
  if (held.to === heading) {
    return []
  }
  if (held.to !== OPPOSITE[heading]) {
    return [held.to]
  }
  const sides: Direction[] = STEP[heading].x === 0 ? ['LEFT', 'RIGHT'] : ['UP', 'DOWN']
  if (held.lean === sides[1]) {
    sides.reverse()
  }
  const side = sides.find((each) => hasRoom(each, held.to, view, own)) ?? sides[0]
  return [side, held.to]
}

function hasRoom(side: Direction, back: Direction, view: PixelSnakesView, own: SnakeView) {
  const head = own.cells[0]
  const beside = {
    x: (head % view.width) + STEP[side].x,
    y: Math.floor(head / view.width) + STEP[side].y,
  }
  const behind = { x: beside.x + STEP[back].x, y: beside.y + STEP[back].y }
  return [beside, behind].every(
    ({ x, y }) =>
      x >= 0 &&
      x < view.width &&
      y >= 0 &&
      y < view.height &&
      view.snakes.every((snake) => !snake.cells.includes(y * view.width + x)),
  )
}
