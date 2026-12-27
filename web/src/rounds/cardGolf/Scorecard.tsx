import type { GolfPlayer } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { ranked, scoreName } from '@/rounds/cardGolf/cardGolfText'

const HAND = [0, 1, 2, 3, 4]

/** The strokes of every player on this hole, and how many cards each has left. */
export function Scorecard({
  players,
  par,
  self,
  sorted = false,
  className,
}: {
  players: GolfPlayer[]
  par: number
  self?: string
  sorted?: boolean
  className?: string
}) {
  return (
    <ul aria-label="Schläge" className={cn('flex w-full flex-col gap-1', className)}>
      {(sorted ? ranked(players) : players).map((player) => {
        const { nickname, team, strokes, cardsLeft, state } = player
        const score = scoreName(player, par)
        return (
          <li
            key={nickname}
            className={cn(
              'flex min-w-0 items-center gap-x-[0.5em] border-l-6 border-(--team) px-[0.4em] leading-snug in-data-[look=animated]:rounded-lg',
              TEAM_COLOURS[team].team,
              nickname === self ? 'bg-secondary' : 'bg-muted',
            )}
          >
            <span className="min-w-0 flex-1 truncate text-left">{nickname}</span>
            {score && <span className="shrink-0 text-gold">{score}</span>}
            <strong
              className="shrink-0"
              aria-label={`${strokes} ${strokes === 1 ? 'Schlag' : 'Schläge'}`}
            >
              {strokes}
            </strong>
            {state === 'PLAYING' && !sorted && (
              <span
                role="img"
                aria-label={`${cardsLeft} Karten`}
                className="flex shrink-0 gap-[0.12em]"
              >
                {HAND.map((place) => (
                  <span
                    key={place}
                    className={cn(
                      'h-[0.8em] w-[0.5em] border border-(--ink)',
                      place < cardsLeft ? 'bg-foreground' : 'bg-transparent opacity-50',
                    )}
                  />
                ))}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
