import { usePlayingShowMoment } from '@/connection/showMoments'
import type { TeamView } from '@/generated/messages'
import { centreOfTheLastBuzzerShown } from '@/lib/buzzerCentre'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const SHOWN_MILLIS = 1_000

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
        className={cn('edge-glow motion-safe:animate-edge-glow', TEAM_COLOURS[team.id].team)}
      />
      <span
        data-testid="shockwave"
        style={{ ...centreOfTheLastBuzzerShown(), animationDuration: `${SHOWN_MILLIS}ms` }}
        className={cn(
          'shockwave animate-shockwave motion-reduce:hidden',
          large && 'shockwave-large',
          TEAM_COLOURS[team.id].team,
        )}
      />
    </div>
  )
}
