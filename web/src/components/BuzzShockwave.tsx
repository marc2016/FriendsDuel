import { usePlayingShowMoment } from '@/connection/showMoments'
import type { Team, TeamView } from '@/generated/messages'
import { centreOfTheLastBuzzerShown } from '@/lib/buzzerCentre'
import { cn } from '@/lib/utils'

const SHOWN_MILLIS = 1_000

const GLOW_COLOURS: Record<Team, string> = {
  RED: '[--glow:var(--team-red)]',
  BLUE: '[--glow:var(--team-blue)]',
}

export function BuzzShockwave({ teams, large = false }: { teams: TeamView[]; large?: boolean }) {
  const buzz = usePlayingShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.effect.type === 'buzzed',
    SHOWN_MILLIS,
  )
  const buzzed = buzz?.moment.type === 'roundEffect' ? buzz.moment.effect.player : undefined
  const team = teams.find((candidate) =>
    candidate.players.some((player) => player.nickname === buzzed),
  )
  if (!buzz || !team) {
    return null
  }
  return (
    <div key={buzz.id} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20">
      <span
        data-testid="edge-glow"
        style={{ animationDuration: `${SHOWN_MILLIS}ms` }}
        className={cn('edge-glow motion-safe:animate-edge-glow', GLOW_COLOURS[team.id])}
      />
      <span
        data-testid="shockwave"
        style={{ ...centreOfTheLastBuzzerShown(), animationDuration: `${SHOWN_MILLIS}ms` }}
        className={cn(
          'shockwave animate-shockwave motion-reduce:hidden',
          large && 'shockwave-large',
          GLOW_COLOURS[team.id],
        )}
      />
    </div>
  )
}
