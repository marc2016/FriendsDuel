import { usePlayingShowMoment } from '@/connection/showMoments'
import type { TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { signedAmount } from '@/lib/signedAmount'
import { cn } from '@/lib/utils'

const SHOWN_MILLIS = 4_000

export function ScoreCorrectionNotice({
  teams,
  large = false,
}: {
  teams: TeamView[]
  large?: boolean
}) {
  const correction = usePlayingShowMoment(
    (moment) => moment.type === 'scoreCorrected',
    SHOWN_MILLIS,
  )?.moment
  if (correction?.type !== 'scoreCorrected') {
    return null
  }
  const team = teams.find((candidate) => candidate.id === correction.team)
  return (
    <p
      role="status"
      className={cn(
        'pointer-events-none fixed inset-x-0 top-20 z-60 lg:top-10 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full border-2 border-(--team) bg-ink px-5 py-2 text-center font-semibold shadow-[0_0_18px_var(--team)] motion-safe:animate-pop',
        large && 'lg:top-3 lg:border-4 lg:px-12 lg:py-5 lg:text-5xl',
        TEAM_COLOURS[correction.team].team,
      )}
    >
      Punkte korrigiert:{' '}
      <span className={TEAM_COLOURS[correction.team].name}>
        {team?.name} {signedAmount(correction.amount)}
      </span>
    </p>
  )
}
