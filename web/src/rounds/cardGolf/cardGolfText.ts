import type {
  CardGolfSettings,
  CardGolfView,
  GolfPlayer,
  GolfResult,
  Team,
} from '@/generated/messages'
import type { GroundLetter } from '@/looks/cardGolfPalette'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

/** The club on each card, by its number. */
export const CLUBS = ['', 'Putter', 'Wedge', 'Eisen', 'Hybrid', 'Holz', 'Driver']

export function summary({ holes, secondsPerHole, points }: CardGolfSettings) {
  return [
    holes === 1 ? '1 Loch' : `${holes} Löcher`,
    `${secondsPerHole} s`,
    points === 1 ? '1 Punkt' : `${points} Punkte`,
  ].join(' · ')
}

export const captionOf = ({ holeNumber, holeCount }: CardGolfView) =>
  `Loch ${holeNumber} von ${holeCount}`

export const strokesText = (strokes: number) => (strokes === 1 ? '1 Schlag' : `${strokes} Schläge`)

/** What the ground under the ball does to a card. */
export const GROUND_RULES: Record<GroundLetter, string> = {
  F: 'genau die Zahl',
  R: 'ein Feld weniger',
  B: 'nur die halbe Weite',
  G: 'auch kürzer',
}

const fieldsText = (fields: number) => (fields === 1 ? '1 Feld' : `${fields} Felder`)

/** How far a card flies from this ground, for example "Bunker: Driver 6 fliegt nur 3 Felder". */
export function cardHint(card: number, ground: GroundLetter) {
  const name = `${CLUBS[card]} ${card}`
  switch (ground) {
    case 'F':
      return `${name} fliegt ${fieldsText(card)}`
    case 'R':
      return `Rough: ${name} fliegt nur ${fieldsText(Math.max(1, card - 1))}`
    case 'B':
      return `Bunker: ${name} fliegt nur ${fieldsText(Math.ceil(card / 2))}`
    case 'G':
      return card === 1 ? `Grün: ${name} rollt 1 Feld` : `Grün: ${name} rollt 1 bis ${card} Felder`
  }
}

/** The names golfers have for a hole, by the strokes above or below par. */
const SCORES: Record<string, string> = {
  '-2': 'Eagle',
  '-1': 'Birdie',
  '0': 'Par',
  '1': 'Bogey',
  '2': 'Doppelbogey',
}

export function scoreName({ strokes, state }: GolfPlayer, par: number) {
  if (state !== 'HOLED') return state === 'PICKED_UP' ? 'aufgehoben' : undefined
  return strokes === 1 ? 'Ass' : SCORES[strokes - par]
}

/** Players who are done, fewest strokes first, then the others in their order. */
export const ranked = (players: GolfPlayer[]) =>
  [...players].sort((one, other) => one.strokes - other.strokes)

const averageText = (average: number) => average.toLocaleString('de', { maximumFractionDigits: 1 })

/** Who won the hole, for example "Rot gewinnt das Loch: 10 Punkte". */
export function resultText({ winners, points }: GolfResult) {
  if (winners.length === 0) return 'Niemand hat dieses Loch gespielt.'
  const gained = points[winners[0]] ?? 0
  const text = gained === 1 ? '1 Punkt' : `${gained} Punkte`
  return winners.length === 1
    ? `${TEAM_NAMES[winners[0]]} gewinnt das Loch: ${text}`
    : `Gleichstand: ${text} für beide`
}

/** The strokes per player of both teams, for example "Rot 3,5 · Blau 3 im Schnitt". */
export const averagesText = ({ averages }: GolfResult) =>
  `${(['RED', 'BLUE'] as const)
    .flatMap((team) => {
      const average = averages[team]
      return average === undefined ? [] : [`${TEAM_NAMES[team]} ${averageText(average)}`]
    })
    .join(' · ')} Schläge im Schnitt`
