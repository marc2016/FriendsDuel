import type {
  IslandBuilding,
  IslandDuelSettings,
  IslandDuelView,
  IslandResource,
  IslandStock,
  Team,
} from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

export const RESOURCES: IslandResource[] = ['WOOD', 'CLAY', 'GRAIN', 'STONE']
export const RESOURCE_NAMES: Record<IslandResource, string> = {
  WOOD: 'Holz',
  CLAY: 'Lehm',
  GRAIN: 'Korn',
  STONE: 'Stein',
}

export const BUILDINGS: IslandBuilding[] = ['ROAD', 'VILLAGE', 'CASTLE']
export const BUILDING_NAMES: Record<IslandBuilding, string> = {
  ROAD: 'Weg',
  VILLAGE: 'Dorf',
  CASTLE: 'Burg',
}

/** So many equal cards the bank takes for another one, as in IslandRules.java. */
export const SWAP = 3

export function countIn(stock: IslandStock, resource: IslandResource) {
  return {
    WOOD: stock.wood,
    CLAY: stock.clay,
    GRAIN: stock.grain,
    STONE: stock.stone,
  }[resource]
}

export function pointsText(points: number) {
  return points === 1 ? '1 Punkt' : `${points} Punkte`
}

export function summary({ rounds, pointsToWin, secondsToBuild, points }: IslandDuelSettings) {
  return `${rounds} Runden · bis ${pointsToWin} Siegpunkte · ${secondsToBuild} s · ${pointsText(points)}`
}

export function priceOf({ prices }: IslandDuelView, building: IslandBuilding) {
  return RESOURCES.flatMap((resource) => {
    const count = prices[building]?.[resource] ?? 0
    return count > 0 ? [{ resource, count }] : []
  })
}

export function canPay(view: IslandDuelView, stock: IslandStock, building: IslandBuilding) {
  return priceOf(view, building).every(({ resource, count }) => countIn(stock, resource) >= count)
}

export function stockText(stock: IslandStock) {
  return RESOURCES.map(
    (resource) => `${countIn(stock, resource)} ${RESOURCE_NAMES[resource]}`,
  ).join(', ')
}

export function teamIn(view: IslandDuelView, team: Team) {
  return view.teams.find((each) => each.team === team)!
}

export function housesOf({ houses }: Pick<IslandDuelView, 'houses'>, team: Team) {
  const own = houses.filter((house) => house.team === team)
  const castles = own.filter((house) => house.castle).length
  return { villages: own.length - castles, castles }
}

export function roundText({ round, rounds }: IslandDuelView) {
  return round === 0 ? 'Aufbau' : `Runde ${round} von ${rounds}`
}

export function resultText({ teams }: IslandDuelView) {
  const [red, blue] = teams
  if (red.points === blue.points) {
    return 'Unentschieden!'
  }
  return `Team ${TEAM_NAMES[red.points > blue.points ? 'RED' : 'BLUE']} gewinnt die Insel!`
}

/** What is going on, for everybody who has nothing to do right now, and for the television. */
export function newsText(view: IslandDuelView) {
  const atTurn = view.teams.filter((team) => team.atTurn)
  const [first] = atTurn
  switch (view.phase) {
    case 'settling':
      return first ? `${first.builder} setzt ein Dorf für ${TEAM_NAMES[first.team]}` : ''
    case 'rolling':
      return first ? `${first.builder} würfelt für alle` : ''
    case 'harvest':
      return view.dice?.first === view.dice?.second ? 'Pasch! Doppelte Ernte!' : 'Die Ernte ist da!'
    case 'building':
      return atTurn.length === 1
        ? `${first.builder} baut noch für ${TEAM_NAMES[first.team]}`
        : 'Beide Teams bauen!'
    default:
      return resultText(view)
  }
}
