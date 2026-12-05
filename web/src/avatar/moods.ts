import { useContext } from 'react'
import { PreviousScoresContext, type PreviousScores } from '@/connection/previousScores'
import {
  ShowMomentsContext,
  useKeptAcrossViews,
  usePlaying,
  type ShowMoment,
} from '@/connection/showMoments'
import type { RoundEffectOccurred, ScoreChanged, Team } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import type { AvatarMood } from './AvatarFigure'

const REACTION_MILLIS = 2000

type Figure = { nickname: string; team: Team }

function reactionToRoundEffect({ roundType, effect }: RoundEffectOccurred, figure: Figure) {
  const cues = ROUND_TYPE_BLOCKS[roundType]?.avatarCues?.(effect) ?? []
  const cue =
    cues.find((cue) => cue.player === figure.nickname) ??
    cues.find((cue) => cue.team === figure.team)
  return cue?.mood
}

type Step = { previousScores: PreviousScores; scoringTeams: Set<Team> }

function pointsGained({ team, points }: ScoreChanged, previousScores: PreviousScores) {
  const previousPoints = previousScores[team]
  return previousPoints === undefined ? 0 : points - previousPoints
}

// The live moments are those since the last view of the room, which are those of a single step.
function stepOf(moments: ShowMoment[], previousScores: PreviousScores): Step {
  const scoringTeams = new Set(
    moments.flatMap((moment) =>
      moment.type === 'scoreChanged' && pointsGained(moment, previousScores) > 0
        ? [moment.team]
        : [],
    ),
  )
  return { previousScores, scoringTeams }
}

function reactionToScore(moment: ScoreChanged, figure: Figure, step: Step) {
  const ownTeam = moment.team === figure.team
  const gained = pointsGained(moment, step.previousScores)
  if (gained > 0) {
    if (ownTeam) {
      return 'happy'
    }
    return step.scoringTeams.has(figure.team) ? undefined : 'sad'
  }
  return ownTeam && gained < 0 ? 'sad' : undefined
}

function reactionTo(moment: ShowMoment, figure: Figure, step: Step): AvatarMood | undefined {
  switch (moment.type) {
    case 'roundEffect':
      return reactionToRoundEffect(moment, figure)
    case 'scoreChanged':
      return reactionToScore(moment, figure, step)
    default:
      return undefined
  }
}

// How the evening ended for a team, as long as the result is shown.
export type EveningOutcome = 'won' | 'lost' | 'tie'

export function outcomeFor(winner: Team | null, team: Team): EveningOutcome {
  if (winner === null) {
    return 'tie'
  }
  return winner === team ? 'won' : 'lost'
}

// The previous points move on with the next view of the room, so each reaction is worked out while
// its moment is still among the live ones and kept from then on. On the result the outcome of the
// evening decides the face for as long as it is shown, whatever moment came last.
export function useAvatarMood(nickname: string, team: Team, outcome?: EveningOutcome): AvatarMood {
  const previousScores = useContext(PreviousScoresContext)
  const moments = useContext(ShowMomentsContext)
  const step = stepOf(
    moments.map(({ moment }) => moment),
    previousScores,
  )
  const latest = moments
    .flatMap(({ id, moment }) => {
      const mood = reactionTo(moment, { nickname, team }, step)
      return mood ? [{ id, mood }] : []
    })
    .at(-1)
  const reaction = usePlaying(useKeptAcrossViews(latest), REACTION_MILLIS)?.mood ?? 'idle'
  if (outcome) {
    return outcome === 'lost' ? 'sad' : 'happy'
  }
  return reaction
}
