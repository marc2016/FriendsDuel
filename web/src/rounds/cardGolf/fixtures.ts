import type { CardGolfView, GolfPlayer } from '@/generated/messages'

const ROWS = [
  'RRRRGGGRR',
  'RRBGGGGRR',
  'RRBGGGGRR',
  'RRFFFGBRR',
  'RFFFFRBRR',
  'RFFBFRRRR',
  'RFFBBFRRR',
  'RRFFFFFRR',
  'RRRFFFFRR',
  'RRRRFFFRR',
  'RRRRRFFRR',
]

const player = (
  nickname: string,
  team: GolfPlayer['team'],
  [column, row]: [number, number],
  strokes: number,
  cardsLeft: number,
  state: GolfPlayer['state'] = 'PLAYING',
): GolfPlayer => ({ nickname, team, ball: { column, row }, strokes, cardsLeft, state })

export const TEE_OFF: CardGolfView = {
  holeNumber: 2,
  holeCount: 5,
  par: 3,
  mostStrokes: 7,
  rows: ROWS,
  cup: { column: 5, row: 1 },
  tee: { column: 5, row: 10 },
  players: [
    player('Anna', 'RED', [5, 10], 0, 3),
    player('Ben', 'RED', [5, 10], 0, 5),
    player('Carla', 'BLUE', [5, 10], 0, 2),
    player('Dirk', 'BLUE', [5, 10], 0, 4),
  ],
  hand: null,
  roundPoints: { RED: 10, BLUE: 0 },
  result: null,
}

export const UNDER_WAY: CardGolfView = {
  ...TEE_OFF,
  players: [
    player('Anna', 'RED', [5, 7], 1, 2),
    player('Ben', 'RED', [3, 6], 2, 3),
    player('Carla', 'BLUE', [2, 4], 2, 5),
    player('Dirk', 'BLUE', [6, 2], 2, 2),
  ],
}

export const SCORED: CardGolfView = {
  ...TEE_OFF,
  players: [
    player('Anna', 'RED', [5, 1], 3, 5, 'HOLED'),
    player('Ben', 'RED', [5, 1], 4, 1, 'HOLED'),
    player('Carla', 'BLUE', [5, 1], 3, 4, 'HOLED'),
    player('Dirk', 'BLUE', [5, 1], 3, 1, 'HOLED'),
  ],
  roundPoints: { RED: 10, BLUE: 10 },
  result: { averages: { RED: 3.5, BLUE: 3 }, winners: ['BLUE'], points: { RED: 0, BLUE: 10 } },
}

/** Anna's own view under way: an iron would fly exactly three fields, the rest is played. */
export const OWN_TURN: CardGolfView = {
  ...UNDER_WAY,
  hand: {
    number: 1,
    cards: [
      { number: 0, reaches: [] },
      {
        number: 3,
        reaches: [
          { column: 2, row: 4 },
          { column: 5, row: 4 },
          { column: 8, row: 4 },
          { column: 5, row: 6 },
        ],
      },
      { number: 0, reaches: [] },
      { number: 1, reaches: [{ column: 5, row: 6 }] },
      { number: 0, reaches: [] },
    ],
  },
}
