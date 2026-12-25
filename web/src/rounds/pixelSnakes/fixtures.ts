import type { PixelSnakesView, SeenSnake, SnakesPicture, Team } from '@/generated/messages'
import { TICKS_PER_LENGTH, straightTrail } from './arena/moves'

const COLOURS = ['pink', 'orange', 'lime', 'violet', 'cyan', 'green', 'coral', 'sky']

/** A snake that goes straight to the right. */
export function seenSnake(
  nickname: string,
  x: number,
  y: number,
  changes: Partial<SeenSnake> = {},
): SeenSnake {
  return {
    nickname,
    x,
    y,
    heading: 0,
    wanted: 0,
    length: 3,
    waiting: 0,
    steeredFor: 0,
    margin: 0,
    ...changes,
  }
}

export function snakesPicture(changes: Partial<SnakesPicture> = {}): SnakesPicture {
  return {
    time: 10_000,
    tick: 100,
    snakes: [
      seenSnake('Anna', 400, 300),
      seenSnake('Ben', 200, 100),
      seenSnake('Carla', 600, 400),
      seenSnake('Dirk', 0, 0, { waiting: 30 }),
    ],
    coins: [
      { x: 460, y: 330 },
      { x: 100, y: 500 },
    ],
    ...changes,
  }
}

const TEAMS: Record<string, Team> = { Carla: 'BLUE', Dirk: 'BLUE' }

export function snakesView(changes: Partial<PixelSnakesView> = {}): PixelSnakesView {
  const picture = changes.picture ?? snakesPicture()
  return {
    phase: 'playing',
    width: 840,
    height: 560,
    snakes: picture.snakes.map((snake, number) => ({
      nickname: snake.nickname,
      team: TEAMS[snake.nickname] ?? 'RED',
      colour: COLOURS[number % COLOURS.length],
      trail:
        snake.waiting > 0
          ? []
          : straightTrail(snake, snake.length * TICKS_PER_LENGTH).flatMap(({ x, y }) => [x, y]),
    })),
    picture,
    result: null,
    me: 'Anna',
    ...changes,
  }
}

/** Twelve players in the largest arena, for the TV. */
export function fullView(): PixelSnakesView {
  const names = 'Anna Ben Carla Dirk Emil Fritzi Gustav Hanna Ida Jan Kim Lea'.split(' ')
  return snakesView({
    width: 1200,
    height: 800,
    picture: snakesPicture({
      snakes: names.map((name, index) => seenSnake(name, 200 + index * 60, 80 + index * 55)),
    }),
    me: null,
  })
}
