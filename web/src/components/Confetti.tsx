import type { CSSProperties } from 'react'
import { usePlayingShowMoment } from '@/connection/showMoments'
import type { Team } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { HANDOVER_MILLIS, celebrationDelay } from '@/looks/trophy/handover'

const PIECES = 80
const GOLDEN_RATIO = 0.618_033_988_7
const PLASTIC_RATIO = 0.754_877_666_2
const LATEST_START_MILLIS = 1_200
const SHORTEST_FALL_MILLIS = 2_200
const LONGEST_FALL_MILLIS = 2_700
const FALLING_MILLIS = 4_000
const GOLD_PIECE = '[--piece:var(--gold)]'

export function Confetti({ large = false }: { large?: boolean }) {
  const finish = usePlayingShowMoment(
    (moment) => moment.type === 'eveningFinished',
    HANDOVER_MILLIS + FALLING_MILLIS,
  )
  if (finish?.moment.type !== 'eveningFinished') {
    return null
  }
  const { winner } = finish.moment
  const delay = celebrationDelay(finish.moment)
  const teams: Team[] = winner ? [winner] : ['RED', 'BLUE']
  const colours = [GOLD_PIECE, ...teams.map((team) => TEAM_COLOURS[team].team)]
  return (
    <div
      key={finish.id}
      data-testid="confetti"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
    >
      {Array.from({ length: PIECES }, (_, piece) => (
        <span
          key={piece}
          data-testid="confetti-piece"
          className={cn(
            'confetti-piece animate-confetti-fall',
            colours[piece % colours.length],
            large && 'confetti-piece-large',
          )}
          style={scatteringOf(piece, delay) as CSSProperties}
        />
      ))}
    </div>
  )
}

// Spreads the pieces evenly but irregularly over the width and the first moments of the fall,
// so that the last of them has landed before the confetti ends.
function scatteringOf(piece: number, delay: number) {
  const spread = (piece * GOLDEN_RATIO) % 1
  const start = (piece * PLASTIC_RATIO) % 1
  return {
    left: `${spread * 100}%`,
    animationDelay: `${delay + start * LATEST_START_MILLIS}ms`,
    animationDuration: `${SHORTEST_FALL_MILLIS + spread * (LONGEST_FALL_MILLIS - SHORTEST_FALL_MILLIS)}ms`,
    '--drift': `${(spread - 0.5) * 12}rem`,
    '--spin': `${360 + spread * 720}deg`,
  }
}
