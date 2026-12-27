import type {
  IslandBuiltRoad,
  IslandDuelView,
  IslandField,
  IslandHouse,
  IslandResource,
  IslandStock,
  IslandTeam,
  Team,
} from '@/generated/messages'

const ROWS: [IslandResource, number][][] = [
  [
    ['WOOD', 3],
    ['GRAIN', 5],
    ['STONE', 1],
  ],
  [
    ['CLAY', 2],
    ['STONE', 6],
    ['WOOD', 4],
    ['CLAY', 6],
  ],
  [
    ['GRAIN', 4],
    ['CLAY', 1],
    ['GRAIN', 2],
  ],
  [
    ['WOOD', 5],
    ['STONE', 3],
    ['WOOD', 5],
    ['CLAY', 3],
  ],
  [
    ['CLAY', 1],
    ['GRAIN', 6],
    ['STONE', 2],
  ],
]

export const FIELDS: IslandField[] = ROWS.flatMap((row, index) =>
  row.map(([resource, number], column) => ({
    x: (row.length === 4 ? 1 : 2) + 2 * column,
    y: 2 + 3 * index,
    resource,
    number,
  })),
)

export function stock(wood = 0, clay = 0, grain = 0, stone = 0): IslandStock {
  return { wood, clay, grain, stone }
}

export function house(corner: number, team: Team, castle = false): IslandHouse {
  return { corner, team, castle }
}

export function road(from: number, to: number, team: Team): IslandBuiltRoad {
  return { road: { from, to }, team }
}

export function islandTeam(team: Team, changes: Partial<IslandTeam> = {}): IslandTeam {
  return {
    team,
    points: 2,
    stock: stock(2, 2),
    builder: team === 'RED' ? 'Anna' : 'Carla',
    atTurn: true,
    longestRoad: 0,
    longRoad: false,
    harvest: null,
    ...changes,
  }
}

/** Anna builds for red and Carla for blue; the viewer is on the television. */
export function islandDuelView(changes: Partial<IslandDuelView> = {}): IslandDuelView {
  return {
    phase: 'building',
    round: 3,
    rounds: 12,
    target: 8,
    fields: FIELDS,
    houses: [house(42, 'RED'), house(104, 'RED'), house(46, 'BLUE'), house(108, 'BLUE')],
    roads: [road(42, 62, 'RED'), road(46, 66, 'BLUE')],
    teams: [islandTeam('RED'), islandTeam('BLUE')],
    dice: { first: 2, second: 6 },
    me: null,
    myTeam: null,
    places: null,
    tips: [],
    prices: {
      ROAD: { WOOD: 1, CLAY: 1 },
      VILLAGE: { WOOD: 1, CLAY: 1, GRAIN: 1 },
      CASTLE: { GRAIN: 2, STONE: 2 },
    },
    roundPoints: null,
    ...changes,
  }
}
