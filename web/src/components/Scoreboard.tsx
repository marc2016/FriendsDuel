import { StageLights } from '@/components/StageLights'
import { useShownPoints } from '@/components/useShownPoints'
import { WinnerSpotlight } from '@/components/WinnerSpotlight'
import type { Team, TeamScoreView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

type ScoreboardProps = {
  scores: TeamScoreView[]
  winner?: Team | null
}

export function Scoreboard({ scores, winner }: ScoreboardProps) {
  return (
    <section aria-label="Punktestand" className="grid grid-cols-2 gap-3">
      {scores.map((score) => (
        <TeamScore key={score.team} score={score} winning={score.team === winner} />
      ))}
    </section>
  )
}

type TeamScoreProps = { score: TeamScoreView; winning: boolean }

function TeamScore({ score, winning }: TeamScoreProps) {
  const { shownPoints, changeId } = useShownPoints(score.team, score.points)
  const tile = (
    <div
      data-testid="team-score"
      className={cn(
        'flex items-baseline justify-between overflow-hidden rounded-xl px-4 py-2',
        TEAM_COLOURS[score.team].glass,
      )}
    >
      <span
        className={cn(
          'flex items-center gap-2 font-display text-lg tracking-[0.2em] uppercase',
          TEAM_COLOURS[score.team].name,
        )}
      >
        {winning && <Trophy />}
        {score.name}
      </span>
      <span
        key={changeId ?? 'unchanged'}
        aria-hidden="true"
        className={cn(
          'show-number text-4xl text-(--team-soft)',
          changeId !== undefined && 'motion-safe:animate-pop',
        )}
      >
        {shownPoints}
      </span>
    </div>
  )
  return (
    <div role="group" aria-label={`${score.name} ${score.points}`} className="relative">
      {winning ? (
        <>
          <WinnerSpotlight />
          <StageLights>{tile}</StageLights>
        </>
      ) : (
        tile
      )}
    </div>
  )
}

export function Trophy() {
  return (
    <svg role="img" aria-label="Pokal" viewBox="0 0 24 24" className="size-[1.2em] fill-gold">
      <path d="M6 2h12v2h4v3a5 5 0 0 1-4.6 5A6 6 0 0 1 13 16v3h4v3H7v-3h4v-3a6 6 0 0 1-4.4-4A5 5 0 0 1 2 7V4h4zm0 4H4v1a3 3 0 0 0 2 2.8zm12 0v3.8A3 3 0 0 0 20 7V6z" />
    </svg>
  )
}
