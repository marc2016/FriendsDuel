import type { TowerDefenseField, TowerDefenseView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { TowerDefenseSpectatorView } from '@/rounds/towerDefense/TowerDefenseSpectatorView'

const WIDTH = 15
const ROWS = 14
const PATH = Array.from({ length: ROWS }, (_, row) => row * WIDTH + Math.floor(WIDTH / 2))

function placeAt(column: number, row: number) {
  return (row - 1) * WIDTH + (column - 1)
}

function onPath(row: number) {
  return PATH[row - 1] ?? 0
}

function field(team: TowerDefenseField['team'], parts: Partial<TowerDefenseField>) {
  return {
    id: `team:${team}`,
    team,
    owner: team === 'RED' ? 'Team Rot' : 'Team Blau',
    player: null,
    width: WIDTH,
    rows: ROWS,
    coins: 60,
    income: 4,
    buildings: [],
    monsters: [],
    path: PATH,
    waiting: 0,
    letThrough: 0,
    ...parts,
  } satisfies TowerDefenseField
}

const START: TowerDefenseView = {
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
      nickname: 'Carla',
      team: 'BLUE',
      colour: 'lime',
      field: 'team:BLUE',
      opponentField: 'team:RED',
    },
  ],
  fields: [
    field('RED', { buildings: [{ place: placeAt(6, 4), kind: 'CANNON' }] }),
    field('BLUE', { monsters: [{ number: 1, sender: 'Anna', place: onPath(2), health: 40 }] }),
  ],
  breakthroughs: { RED: 0, BLUE: 0 },
  winners: [],
  me: null,
  rules: {
    cannon: 30,
    barrier: 10,
    monster: 5,
    incomePerPlayer: 2,
    cannonRange: 2,
    cannonDamage: 10,
    monsterHealth: 40,
  },
}

const ATTACKING: TowerDefenseView = {
  ...START,
  fields: [
    field('RED', {
      coins: 30,
      buildings: [{ place: placeAt(6, 4), kind: 'CANNON' }],
      monsters: [{ number: 2, sender: 'Carla', place: onPath(4), health: 20 }],
    }),
    field('BLUE', {
      buildings: [{ place: placeAt(9, 9), kind: 'BARRIER' }],
      monsters: [{ number: 1, sender: 'Anna', place: onPath(9), health: 40 }],
    }),
  ],
}

const THROUGH: TowerDefenseView = {
  ...ATTACKING,
  fields: [
    field('RED', { coins: 45, buildings: [{ place: placeAt(6, 4), kind: 'CANNON' }] }),
    field('BLUE', { buildings: [{ place: placeAt(9, 9), kind: 'BARRIER' }], letThrough: 1 }),
  ],
  breakthroughs: { RED: 0, BLUE: 1 },
}

const FINAL_WHISTLE: TowerDefenseView = { ...THROUGH, phase: 'finalWhistle', winners: ['RED'] }

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <TowerDefenseSpectatorView key="start" content={START} />,
        <TowerDefenseSpectatorView key="attacking" content={ATTACKING} />,
        <TowerDefenseSpectatorView key="through" content={THROUGH} />,
        <TowerDefenseSpectatorView key="whistle" content={FINAL_WHISTLE} />,
      ]}
    />
  )
}
