import type { TowerDefenseField, TowerDefenseView } from '@/generated/messages'

/** Places counted from 0 for a column and row counted from 1. */
export function at(column: number, row: number, width: number) {
  return (row - 1) * width + (column - 1)
}

function straightDown(width: number) {
  return Array.from({ length: 14 }, (_, row) => row * width + Math.floor(width / 2))
}

export function field(overrides: Partial<TowerDefenseField> & { id: string }): TowerDefenseField {
  const width = overrides.width ?? 15
  return {
    team: 'RED',
    owner: 'Team Rot',
    player: null,
    width,
    rows: 14,
    coins: 80,
    income: 4,
    buildings: [],
    monsters: [],
    path: straightDown(width),
    waiting: 0,
    letThrough: 0,
    ...overrides,
  }
}

export const RULES: TowerDefenseView['rules'] = {
  cannon: 30,
  barrier: 10,
  monster: 5,
  incomePerPlayer: 2,
  cannonRange: 2,
  cannonDamage: 10,
  monsterHealth: 40,
}

export const TEAM_ROUND: TowerDefenseView = {
  phase: 'playing',
  fieldMode: 'team',
  players: [
    {
      nickname: 'Anna',
      team: 'RED',
      colour: 'pink',
      field: 'team:RED',
      opponentField: 'team:BLUE',
    },
    {
      nickname: 'Ben',
      team: 'RED',
      colour: 'orange',
      field: 'team:RED',
      opponentField: 'team:BLUE',
    },
    {
      nickname: 'Carla',
      team: 'BLUE',
      colour: 'lime',
      field: 'team:BLUE',
      opponentField: 'team:RED',
    },
    {
      nickname: 'Dirk',
      team: 'BLUE',
      colour: 'violet',
      field: 'team:BLUE',
      opponentField: 'team:RED',
    },
  ],
  fields: [
    field({
      id: 'team:RED',
      coins: 46,
      buildings: [{ place: at(3, 3, 15), kind: 'CANNON' }],
      monsters: [{ number: 4, sender: 'Carla', place: at(8, 5, 15), health: 30 }],
    }),
    field({
      id: 'team:BLUE',
      team: 'BLUE',
      owner: 'Team Blau',
      coins: 95,
      buildings: [{ place: at(5, 6, 15), kind: 'BARRIER' }],
      monsters: [
        { number: 1, sender: 'Anna', place: at(8, 2, 15), health: 40 },
        { number: 2, sender: 'Ben', place: at(8, 2, 15), health: 40 },
      ],
    }),
  ],
  breakthroughs: { RED: 3, BLUE: 4 },
  winners: [],
  me: 'Anna',
  rules: RULES,
}

const NAMES = [
  'Anna',
  'Ben',
  'Carla',
  'Dirk',
  'Emil',
  'Fritz',
  'Gina',
  'Hugo',
  'Ida',
  'Jan',
  'Kim',
  'Lea',
]
const COLOURS = [
  'pink',
  'orange',
  'lime',
  'violet',
  'cyan',
  'yellow',
  'coral',
  'sky',
  'mint',
  'lavender',
  'peach',
  'white',
]

export const TWELVE_FIELDS: TowerDefenseView = {
  phase: 'playing',
  fieldMode: 'player',
  players: NAMES.map((nickname, index) => ({
    nickname,
    team: index < 6 ? 'RED' : 'BLUE',
    colour: COLOURS[index],
    field: `player:${nickname}`,
    opponentField: `player:${NAMES[(index + 6) % 12]}`,
  })),
  fields: NAMES.map((nickname, index) =>
    field({
      id: `player:${nickname}`,
      team: index < 6 ? 'RED' : 'BLUE',
      owner: nickname,
      player: nickname,
      width: 7,
      coins: 40,
      income: 2,
    }),
  ),
  breakthroughs: { RED: 0, BLUE: 0 },
  winners: [],
  me: null,
  rules: RULES,
}
