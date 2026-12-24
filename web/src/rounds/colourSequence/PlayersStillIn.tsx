import type { ColourSequencePlayer } from '@/generated/messages'
import { cn } from '@/lib/utils'

/** "Noch dabei": everyone with the counted taps, a tick when done, the ones out muted below. */
export function PlayersStillIn({
  players,
  large,
}: {
  players: ColourSequencePlayer[]
  large?: boolean
}) {
  const shown = players.filter((player) => !player.removed || player.outAt !== null)
  const stillIn = shown.filter((player) => player.outAt === null)
  const out = shown.filter((player) => player.outAt !== null)
  return (
    <section
      aria-label="Noch dabei"
      className={cn('panel p-3 md:py-1', large && 'min-h-0 flex-1 p-[1.5cqmin]')}
    >
      <p
        className={cn(
          'font-display',
          !large && 'md:hidden',
          large ? 'text-round-label' : 'text-sm',
        )}
      >
        Noch dabei
      </p>
      <ul
        className={cn(
          'flex flex-col gap-1',
          large ? 'text-round-detail' : 'md:flex-row md:flex-wrap md:justify-center md:gap-x-6',
        )}
      >
        {[...stillIn, ...out].map((player) => (
          <li
            key={player.nickname}
            className={cn('flex items-center gap-2', player.outAt !== null && 'opacity-60')}
          >
            {large && <Figure team={player.team} />}
            <span
              className={cn(
                'flex-1 truncate',
                player.team === 'RED' ? 'text-team-red' : 'text-team-blue',
              )}
            >
              {player.nickname}
            </span>
            <span>
              {player.outAt !== null
                ? `Raus bei ${player.outAt}`
                : player.done
                  ? `${player.taps} ✓`
                  : player.taps}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A plain figure in the team's colour. */
function Figure({ team }: { team: ColourSequencePlayer['team'] }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block size-[3cqmin]', team === 'RED' ? 'bg-team-red' : 'bg-team-blue')}
    />
  )
}
