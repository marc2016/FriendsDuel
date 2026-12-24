import type { Team, TimelineSettings, TimelineView } from '@/generated/messages'

export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

// Before this year a bare number could be taken for one before our era.
const FIRST_YEAR_WITHOUT_ERA = 500

export function yearText({ year, about }: { year: number; about: boolean }) {
  const era = year < 0 ? ' v. Chr.' : year < FIRST_YEAR_WITHOUT_ERA ? ' n. Chr.' : ''
  return `${about ? 'um ' : ''}${Math.abs(year)}${era}`
}

// More cards than this get a second row, so that their titles stay readable from the sofa.
const MOST_CARDS_IN_ONE_ROW = 5

export function isLong(line: TimelineView['line']) {
  return line.length > MOST_CARDS_IN_ONE_ROW
}

/** A gap by the years around it, such as "zwischen 1969 und 1995". */
export function gapInWords(line: TimelineView['line'], gap: number) {
  if (gap === 0) return `vor ${yearText(line[0])}`
  const before = yearText(line[gap - 1])
  return gap === line.length ? `nach ${before}` : `zwischen ${before} und ${yearText(line[gap])}`
}

export function namesInWords(names: string[]) {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} und ${names.at(-1)}`
}

/** Who is for which gap and who of the team has not decided yet, such as "Anna: vor 1969". */
export function tipLines(view: TimelineView) {
  const gaps = [...new Set(view.tips.map(({ gap }) => gap))].sort((one, other) => one - other)
  const undecided = view.players
    .filter(({ team }) => team === view.teamAtTurn)
    .map(({ nickname }) => nickname)
    .filter((nickname) => !view.tips.some((tip) => tip.nickname === nickname))
  return [
    ...gaps.map((gap) => `${namesInWords(tippersOf(view, gap))}: ${gapInWords(view.line, gap)}`),
    ...(undecided.length > 0
      ? [`${namesInWords(undecided)} ${undecided.length === 1 ? 'überlegt' : 'überlegen'} noch`]
      : []),
  ]
}

export function tippersOf(view: TimelineView, gap: number) {
  return view.tips.filter((tip) => tip.gap === gap).map(({ nickname }) => nickname)
}

export function progress({ cardNumber, cardCount }: TimelineView) {
  return cardCount === 0 ? undefined : `Karte ${cardNumber} von ${cardCount}`
}

export function taskLine({ phase, teamAtTurn }: TimelineView) {
  if (teamAtTurn === null) return null
  return phase === 'stealing'
    ? `${TEAM_NAMES[teamAtTurn]} darf klauen: Wo gehört die Karte wirklich hin?`
    : `${TEAM_NAMES[teamAtTurn]} ist dran: Wo gehört die Karte hin?`
}

/** What the right gap brings, and what happens otherwise. */
export function stakeLine({ phase, teamAtTurn, points, countsTwice }: TimelineView) {
  if (teamAtTurn === null) return null
  const worth = `${points} Punkte${countsTwice ? ' (doppelt)' : ''}`
  return phase === 'stealing'
    ? `Klauen bringt ${worth}.`
    : `Richtig bringt ${worth}, sonst darf ${TEAM_NAMES[teamAtTurn === 'RED' ? 'BLUE' : 'RED']} klauen.`
}

export function resultLine({ reveal }: TimelineView) {
  if (!reveal) return null
  const { placer, scorer, points } = reveal
  if (scorer === null) return 'Niemand hat die richtige Lücke gefunden.'
  return scorer === placer
    ? `${TEAM_NAMES[scorer]} liegt richtig: +${points} Punkte`
    : `${TEAM_NAMES[scorer]} klaut die Karte: +${points} Punkte`
}

export function pointsOfBothTeams(points: TimelineView['roundPoints']) {
  return `Rot ${points.RED ?? 0} : ${points.BLUE ?? 0} Blau`
}

export function summary(settings: TimelineSettings) {
  const { cards, pack, packName, secondsToPlace, secondsToSteal, points, stealPoints } = settings
  return `${cards} Karten · ${pack === null ? 'alle Pakete' : packName} · ${secondsToPlace} s / ${secondsToSteal} s · ${points} + ${stealPoints} Punkte`
}

export const NO_CARDS = 'Der Katalog hatte keine Karten für diese Runde.'
