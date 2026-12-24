import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import type { ReactionRoundRanked, ReactionRoundResult } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { TEAM_NAMES } from '@/rounds/reactionRound/reactionTimes'

// The fastest stands in the middle, the second on the left and the third on the right.
const STEPS = [
  { order: 'order-2', step: 'h-20 md:h-24' },
  { order: 'order-1', step: 'h-12 md:h-18' },
  { order: 'order-3', step: 'h-8 md:h-11' },
]

/** The three fastest of a heat on a podium with their times (issue 207). */
export function WinnersPodium({
  fastest,
  points,
}: {
  fastest: ReactionRoundRanked[]
  points: ReactionRoundResult['points']
}) {
  return (
    <ol
      aria-label="Siegertreppchen"
      className="mx-auto grid w-full max-w-xl auto-cols-fr grid-flow-col items-end gap-2"
    >
      {fastest.slice(0, STEPS.length).map((ranked, place) => (
        <PodiumPlace
          key={ranked.nickname}
          ranked={ranked}
          place={place}
          points={ranked.winner ? (points[ranked.team] ?? 0) : null}
        />
      ))}
    </ol>
  )
}

function PodiumPlace({
  ranked: { nickname, team, millis },
  place,
  points,
}: {
  ranked: ReactionRoundRanked
  place: number
  /** What the heat brought the team, only for a winner. */
  points: number | null
}) {
  const player = useRoomPlayer(nickname)
  const { order, step } = STEPS[place]
  return (
    <li data-team={team} className={cn('flex min-w-0 flex-col items-center text-center', order)}>
      {player && (
        <span
          aria-hidden="true"
          className="block h-20 md:h-[min(7rem,11dvh)] [&>svg]:h-full [&>svg]:w-auto"
        >
          <AvatarFigure avatar={player.avatar} team={team} name={nickname} />
        </span>
      )}
      <span className={cn('max-w-full truncate font-semibold', TEAM_COLOURS[team].name)}>
        {nickname}
        <span className="sr-only"> ({TEAM_NAMES[team]})</span>
      </span>
      <span className="flex gap-[0.5em]">
        <span className="font-display">{millis} ms</span>
        {points !== null && <span className="font-extrabold text-gold">+{points}</span>}
      </span>
      <span
        className={cn(
          'grid w-full place-items-center font-display text-3xl',
          place === 0 ? 'panel-lit' : 'panel-quiet',
          step,
        )}
      >
        {place + 1}.
      </span>
    </li>
  )
}
