import { insideOf, inTurns, startField3d, tenth, type Seen } from '@/looks/stage3d/fields'
import { snakeColour } from '@/looks/pixelSnakesPalette'
import { edgeArrow } from './edgeArrow'
import type { Point } from './moves'
import type { SnakesGame } from './SnakesGame'
import type { Direction, ShownSnake, SnakesWatch } from './SnakesWatch'

// The same view as in SnakesGame.ts.
const LEAST_CLOSE_SIDE = 280
const MOST_PIXELS_PER_UNIT = 1.6
const WALL = 8
const CRASH_MILLIS = 600
const ARROW_FROM_EDGE = 20
const ARROW_FROM_TOP = 52
const MOST_ARROW_NAMES = 4
const LEAST_ARROW = 0.75

/** Only every second place of a body: they lie closer together than a body is wide. */
function thinned(line: Point[]) {
  return line.flatMap(({ x, y }, place) =>
    place % 2 === 0 || place === line.length - 1 ? [tenth(x), tenth(y)] : [],
  )
}

/** Shows the arena in the 3D show, with the same functions as `startSnakes` of SnakesGame.ts. */
export function startSnakes(
  parent: HTMLElement,
  watch: SnakesWatch,
  close: boolean,
  direction?: Direction,
): SnakesGame {
  const arena = watch.arena()
  let middle: Point | null = null

  const look = (width: number, height: number, snakes: ShownSnake[]): Seen => {
    const mine = snakes.find((snake) => snake.mine)
    middle = close && mine ? mine.line[0] : middle
    const zoom = close
      ? Math.min(Math.sqrt(width * height) / LEAST_CLOSE_SIDE, MOST_PIXELS_PER_UNIT)
      : Math.min(width / (arena.width + 2 * WALL), height / (arena.height + 2 * WALL))
    const along = (at: number | undefined, size: number, shown: number) =>
      insideOf(at ?? size / 2, shown / zoom, -WALL, size + 2 * WALL)
    return [
      along(middle?.x, arena.width, width),
      along(middle?.y, arena.height, height),
      height / zoom,
    ]
  }

  /** At the edge of the own view, the way to the snakes outside of it. */
  const arrowsTo = (snakes: ShownSnake[], [x, y, high]: Seen, ratio: number, pixel: number) => {
    const wide = high * ratio
    const box = {
      left: x - wide / 2 + ARROW_FROM_EDGE * pixel,
      right: x + wide / 2 - ARROW_FROM_EDGE * pixel,
      top: y - high / 2 + ARROW_FROM_TOP * pixel,
      bottom: y + high / 2 - ARROW_FROM_EDGE * pixel,
    }
    const far = ({ line: [head] }: ShownSnake) => Math.hypot(head.x - x, head.y - y)
    return snakes
      .filter(
        ({ line: [head] }) =>
          Math.abs(head.x - x) > wide / 2 || Math.abs(head.y - y) > high / 2,
      )
      .sort((one, other) => far(one) - far(other))
      .flatMap((snake, order) => {
        const arrow = edgeArrow(box, snake.line[0])
        return arrow
          ? [
              {
                x: tenth(arrow.x),
                y: tenth(arrow.y),
                angle: inTurns(arrow.angle),
                size: Math.max(LEAST_ARROW, 1 - far(snake) / arena.width),
                colour: snakeColour(snake.colour),
                name: order < MOST_ARROW_NAMES ? snake.nickname : '',
              },
            ]
          : []
      })
  }

  const stop = startField3d({
    element: parent,
    game: 'pixelSnakes',
    scenery: arena,
    picture: ({ width, height }) => {
      if (direction) {
        watch.steer(direction())
      }
      const snakes = watch.snakes()
      const seen = look(width, height, snakes)
      const pixel = seen[2] / height
      const now = performance.now()
      return {
        windows: [{ seen }],
        pixel,
        snakes: snakes.map((snake) => ({
          name: snake.nickname,
          mine: snake.mine,
          colour: snakeColour(snake.colour),
          heading: inTurns(snake.heading),
          line: thinned(snake.line),
        })),
        coins: watch.coins(snakes).flatMap(({ x, y }) => [x, y]),
        crashes: watch.crashes(CRASH_MILLIS).map(({ line, at }) => ({
          line: thinned(line),
          part: (now - at) / CRASH_MILLIS,
        })),
        arrows: close ? arrowsTo(snakes, seen, width / height, pixel) : [],
      }
    },
  })
  return { stop }
}
