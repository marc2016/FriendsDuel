import type { PixelSnakesView, SnakeView, Team } from '@/generated/messages'

const COLOURS = ['pink', 'orange', 'lime', 'violet', 'cyan', 'green', 'coral', 'sky']

export function snake(
  nickname: string,
  team: Team,
  cells: number[],
  extra: Partial<SnakeView> = {},
): SnakeView {
  return {
    nickname,
    team,
    colour: COLOURS[nickname.length % COLOURS.length],
    cells,
    direction: 'RIGHT',
    length: cells.length,
    waiting: 0,
    ...extra,
  }
}

export function snakesView(extra: Partial<PixelSnakesView> = {}): PixelSnakesView {
  return {
    phase: 'playing',
    width: 24,
    height: 14,
    snakes: [
      snake('Anna', 'RED', [27, 26, 25, 24, 23]),
      snake('Ben', 'RED', [300, 301, 302], { direction: 'LEFT' }),
      snake('Carla', 'BLUE', [100, 99, 98, 97]),
      snake('Dirk', 'BLUE', [], { waiting: 7, length: 3 }),
    ],
    coins: [50, 150, 200, 250, 310, 120],
    averages: { RED: 4, BLUE: 3.5 },
    result: null,
    me: 'Anna',
    planned: [],
    stepsPerSecond: 6,
    waitSteps: 12,
    ...extra,
  }
}

/** Twelve players on the largest field, for the TV. */
export function fullView(): PixelSnakesView {
  const names = [
    'Anna',
    'Ben',
    'Carla',
    'Dirk',
    'Emil',
    'Fritzi',
    'Gustav',
    'Hanna',
    'Ida',
    'Jan',
    'Kim',
    'Lea',
  ]
  return snakesView({
    width: 32,
    height: 18,
    snakes: names.map((name, index) =>
      snake(name, index % 2 === 0 ? 'RED' : 'BLUE', [
        index * 40 + 3,
        index * 40 + 2,
        index * 40 + 1,
      ]),
    ),
    me: null,
  })
}
