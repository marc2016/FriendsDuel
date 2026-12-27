import type { QuizCakeSettings, QuizCakeView, Team } from '@/generated/messages'

export const TEAMS: Team[] = ['RED', 'BLUE']
export const TEAM_NAMES: Record<Team, string> = { RED: 'Rot', BLUE: 'Blau' }

const DIFFICULTIES: Record<string, string> = {
  leicht: 'leichte Fragen',
  mittel: 'mittlere Fragen',
  schwer: 'schwere Fragen',
}

export function summary({
  questions,
  playersChoose,
  topics,
  difficulty,
  secondsToAnswer,
  points,
}: QuizCakeSettings) {
  return [
    `${questions} Fragen`,
    playersChoose
      ? topics.length === 0
        ? 'Spieler wählen die Themen'
        : `Spieler wählen aus ${topics.length} Themen`
      : `${topics.length} feste Themen`,
    ...(difficulty === null ? [] : [DIFFICULTIES[difficulty]]),
    `${secondsToAnswer} s`,
    points === 1 ? '1 Punkt' : `${points} Punkte`,
  ].join(' · ')
}

export function progress({ phase, questionNumber, questionCount }: QuizCakeView) {
  return phase === 'voting' || phase === 'over'
    ? undefined
    : `Frage ${questionNumber} von ${questionCount}`
}

export const pointsOfBothTeams = (points: Partial<Record<Team, number>>) =>
  TEAMS.map((team) => `${TEAM_NAMES[team]} ${points[team] ?? 0}`).join(' · ')

/** What the question is about and which team plays for the piece. */
export function stakeLine({ topic, topics, teamAtTurn }: QuizCakeView) {
  return topic === null || teamAtTurn === null
    ? ''
    : `${topics[topic]} · ${TEAM_NAMES[teamAtTurn]} spielt um das Stück`
}

/** Who gets the piece, or why nobody does. */
export function resultLine({ reveal, topic, topics, teamAtTurn }: QuizCakeView) {
  if (!reveal || topic === null) return ''
  const { pieceFor, justFull, right, teamOptions } = reveal
  const piece = `das Stück „${topics[topic]}“`
  if (pieceFor) {
    if (justFull.includes(pieceFor)) return `Die Torte von Team ${TEAM_NAMES[pieceFor]} ist voll!`
    return pieceFor === teamAtTurn
      ? `${TEAM_NAMES[pieceFor]} holt ${piece}!`
      : `${TEAM_NAMES[pieceFor]} schnappt sich ${piece}!`
  }
  const knew = TEAMS.find((team) => teamOptions[team] === right)
  return knew
    ? `${TEAM_NAMES[knew]} liegt richtig und hat das Stück schon.`
    : 'Kein Team lag richtig.'
}

/** Who has the piece already, for the player who chooses. */
export function missingPieces({ topics, cakes, teamAtTurn }: QuizCakeView) {
  const owned = teamAtTurn ? (cakes[teamAtTurn] ?? []) : []
  return topics.map((_, piece) => piece).filter((piece) => !owned.includes(piece))
}
