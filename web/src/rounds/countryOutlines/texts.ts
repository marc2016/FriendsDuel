import type { CountryOutlinesView, OutlineKind, Team } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

const TEAMS: Team[] = ['RED', 'BLUE']

type Words = { what: string; question: string; place: string }

const WORDS: Record<OutlineKind, Words> = {
  COUNTRY: { what: 'Land', question: 'Welches Land ist das?', place: 'Hauptstadt' },
  GERMAN_STATE: {
    what: 'Bundesland',
    question: 'Welches Bundesland ist das?',
    place: 'Landeshauptstadt',
  },
  US_STATE: {
    what: 'US-Staat',
    question: 'Welcher US-Staat ist das?',
    place: 'Hauptstadt',
  },
  ISLAND: { what: 'Insel', question: 'Welche Insel ist das?', place: 'Größter Ort' },
  AUSTRIAN_STATE: {
    what: 'Bundesland',
    question: 'Welches Bundesland in Österreich ist das?',
    place: 'Landeshauptstadt',
  },
  SWISS_CANTON: { what: 'Kanton', question: 'Welcher Kanton ist das?', place: 'Hauptort' },
  ITALIAN_REGION: {
    what: 'Region',
    question: 'Welche Region in Italien ist das?',
    place: 'Hauptstadt',
  },
}

export const NOTHING_TO_GUESS = 'Gerade gibt es keine Umrisse zum Raten.'
export const ALL_GUESSED = 'Alle Umrisse geraten'

export const wordsOf = ({ kind }: Pick<CountryOutlinesView, 'kind'>) => WORDS[kind ?? 'COUNTRY']

export const pointsText = (points: number) => (points === 1 ? '1 Punkt' : `${points} Punkte`)

export const progressOf = (view: CountryOutlinesView) =>
  `${wordsOf(view).what} ${view.number} von ${view.count}`

export const roundScores = ({ roundPoints }: CountryOutlinesView) =>
  TEAMS.map((team) => `${TEAM_NAMES[team]} ${roundPoints[team] ?? 0}`).join(' · ')

/** The four steps of an outline with what a right answer is worth in each of them. */
export const stepsOf = (view: CountryOutlinesView) => [
  { name: 'Umriss', points: 4 },
  { name: 'Nachbarn und Meer', points: 3 },
  { name: wordsOf(view).place, points: 2 },
  { name: '1. Buchstabe', points: 1 },
]

export const solversText = ({ solvers }: CountryOutlinesView) =>
  solvers.length === 0
    ? 'Niemand hat es erkannt.'
    : solvers
        .map(({ player, team, points }) => `${player}: +${points} für ${TEAM_NAMES[team]}`)
        .join(' · ')

/** What the player of this device should know right now, while the outline is guessed. */
export function ownLine(view: CountryOutlinesView, self: string | undefined) {
  if (view.solution) {
    const own = view.solvers.find(({ player }) => player === self)
    return own
      ? 'Richtig! Verrate den anderen nichts.'
      : 'Dein Team hat es. Verrate den anderen nichts.'
  }
  const wrong = view.ownWrong.at(-1)
  if (self !== undefined && view.tried.includes(self)) {
    const next =
      view.hints < 3 ? 'Neuer Versuch beim nächsten Hinweis.' : 'Das war der letzte Versuch.'
    return wrong ? `„${wrong}“ ist es nicht. ${next}` : next
  }
  if (wrong) return `Nicht richtig war: ${view.ownWrong.map((text) => `„${text}“`).join(', ')}`
  return 'Ein Versuch je Hinweis.'
}
