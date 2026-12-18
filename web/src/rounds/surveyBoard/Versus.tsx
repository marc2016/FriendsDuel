import type { SurveyBoardView, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/surveyBoard/useLatestEffect'

const TEAM_TEXT: Record<Team, string> = { RED: 'text-team-red-soft', BLUE: 'text-team-blue-soft' }

const IN_FACEOFF = new Set<SurveyBoardView['phase']>(['BUZZING', 'FACEOFF_ANSWER', 'VERDICT'])

export function Versus({ view }: { view: SurveyBoardView }) {
  const buzz = useLatestEffect('buzzed')
  const faceoff = IN_FACEOFF.has(view.phase) && view.controlTeam === null
  const name = (team: Team) => {
    const player = view.front[team]
    const popping = buzz !== undefined && buzz.effect.player === player
    const acting = faceoff && view.actor === player
    return (
      <span
        key={popping ? `${team}-${buzz.id}` : team}
        data-team={team}
        data-acting={acting || undefined}
        className={cn(
          'inline-block',
          TEAM_TEXT[team],
          acting &&
            'text-foreground underline decoration-gold decoration-[0.4cqmin] underline-offset-[0.8cqmin]',
          popping && 'motion-safe:animate-pop',
        )}
      >
        {player}
      </span>
    )
  }
  return (
    <div className="flex min-w-0 flex-col items-center">
      <p
        data-testid="versus"
        className="font-display text-round-line leading-tight tracking-wide wrap-anywhere uppercase"
      >
        {name('RED')} <span className="text-round-caption text-gold">gegen</span> {name('BLUE')}
      </p>
      {view.rankToBeat !== null && (
        <p className="text-round-caption text-muted-foreground">
          Zu schlagen: Platz {view.rankToBeat}
        </p>
      )}
    </div>
  )
}
