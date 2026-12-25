/** The way of a snake, the same as in Snake.java and PixelSnakesRules.java on the server. */
export type Point = { x: number; y: number }

export const TICK_MILLIS = 50
export const TICKS_PER_LENGTH = 6
export const START_LENGTH = 3
/** How wide a snake is; all lengths are in the same units. */
export const WIDTH = 12
export const COIN_DISTANCE = 14

const WAY_PER_TICK = 2.7
const TURN_PER_TICK = 0.21

/** The same angle between -π and π. */
export function wrapped(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle))
}

/** One tick on: the snake turns towards the wanted direction, in degrees, but not at once. */
export function moved<Snake extends Point & { heading: number; wanted: number }>(
  snake: Snake,
): Snake {
  const left = wrapped((snake.wanted * Math.PI) / 180 - snake.heading)
  const turn = Math.min(TURN_PER_TICK, Math.max(-TURN_PER_TICK, left))
  const heading = rounded(wrapped(snake.heading + turn), 1000)
  return {
    ...snake,
    heading,
    x: rounded(snake.x + Math.cos(heading) * WAY_PER_TICK, 100),
    y: rounded(snake.y + Math.sin(heading) * WAY_PER_TICK, 100),
  }
}

/** Where a snake lies that came straight to this place, the head first. */
export function straightTrail(
  { x, y, heading }: Point & { heading: number },
  ticks = START_LENGTH * TICKS_PER_LENGTH,
): Point[] {
  return Array.from({ length: ticks }, (_, tick) => ({
    x: x - Math.cos(heading) * tick * WAY_PER_TICK,
    y: y - Math.sin(heading) * tick * WAY_PER_TICK,
  }))
}

function rounded(value: number, parts: number) {
  return Math.round(value * parts) / parts
}
