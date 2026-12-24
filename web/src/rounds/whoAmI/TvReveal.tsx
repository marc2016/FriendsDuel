import type { WhoAmIReveal } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { roundPointsText } from '@/rounds/whoAmI/roundPointsText'
import { useLatestEffectOf } from '@/rounds/whoAmI/whoAmIEffects'

// The broad wall has more room across than down.
const MOST_TERMS_IN_ONE_COLUMN = 4

export function TvReveal({ reveal }: { reveal: WhoAmIReveal }) {
  const revealed = useLatestEffectOf('revealed')
  const many = reveal.terms.length > MOST_TERMS_IN_ONE_COLUMN
  return (
    <>
      <ul
        key={revealed?.id ?? 'still'}
        aria-label="Auflösung"
        className={cn(
          'flex min-h-0 w-full flex-col gap-[1cqmin]',
          many && 'wide-wall:grid wide-wall:grid-cols-2 wide-wall:gap-x-[2cqmin]',
          revealed && 'motion-safe:animate-pop',
        )}
      >
        {reveal.terms.map(({ player, team, term, points }) => (
          <li
            key={player}
            data-team={team}
            className="panel grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] items-baseline gap-x-[2cqmin] rounded-[1.6cqmin] px-[2.4cqmin] py-[1cqmin] wide-wall:py-[0.6cqmin]"
          >
            <span
              className={cn(
                'font-display text-round-tile tracking-wide wrap-anywhere uppercase',
                TEAM_COLOURS[team].name,
              )}
            >
              {player}
            </span>
            <span
              className={cn(
                'font-display text-round-answer wrap-anywhere text-gold',
                many && 'wide-wall:text-round-tile',
              )}
            >
              {term}
            </span>
            <span className="show-number text-round-tile">{points} Punkte</span>
          </li>
        ))}
      </ul>
      <p className="panel rounded-[1.4cqmin] px-[3cqmin] py-[0.8cqmin] font-display text-round-badge tracking-wide">
        {roundPointsText(reveal)}
      </p>
    </>
  )
}
