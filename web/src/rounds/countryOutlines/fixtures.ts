import type { CountryOutlinesView } from '@/generated/messages'
import croatia from '@/rounds/countryOutlines/example.json'

const { map, flag } = croatia

const HINTS: Partial<CountryOutlinesView>[] = [
  {},
  { land: map.land, borders: map.borders },
  { place: { name: 'Zagreb', x: map.placeX, y: map.placeY } },
  { firstLetter: 'K' },
]

/** Croatia with so many hints, as the server sends it. */
export function outlineView(
  hints = 0,
  changes: Partial<CountryOutlinesView> = {},
): CountryOutlinesView {
  return {
    phase: 'GUESSING',
    number: 3,
    count: 8,
    kind: 'COUNTRY',
    hints,
    worth: 4 - hints,
    secondsPerHint: 10,
    outline: map.outline,
    land: null,
    borders: null,
    place: null,
    firstLetter: null,
    solvers: [],
    searching: ['Anna', 'Ben', 'Carla'],
    tried: [],
    ownWrong: [],
    solution: null,
    roundPoints: { RED: 7, BLUE: 4 },
    ...Object.assign({}, ...HINTS.slice(0, hints + 1)),
    ...changes,
  }
}

export const SOLUTION: NonNullable<CountryOutlinesView['solution']> = {
  name: 'Kroatien',
  place: 'Zagreb',
  fact: 'Mehr als tausend Inseln, Riffe und Felsen gehören dazu.',
  flag,
  wrong: [],
}

export const REVEALED = outlineView(3, {
  phase: 'REVEALED',
  worth: 0,
  searching: [],
  solvers: [
    { player: 'Ben', team: 'RED', points: 4 },
    { player: 'Carla', team: 'BLUE', points: 2 },
  ],
  solution: { ...SOLUTION, wrong: [{ player: 'Anna', text: 'Slowenien' }] },
  roundPoints: { RED: 11, BLUE: 6 },
})
