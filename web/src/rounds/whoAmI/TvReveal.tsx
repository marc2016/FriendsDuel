import type { WhoAmIReveal } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { roundPointsText } from '@/rounds/whoAmI/roundPointsText'
import { useLatestEffectOf } from '@/rounds/whoAmI/whoAmIEffects'

export function TvReveal({ reveal }: { reveal: WhoAmIReveal }) {
  const revealed = useLatestEffectOf('revealed')
  return (
    <>
      <ul
        key={revealed?.id ?? 'still'}
        aria-label="Auflösung"
        className={cn(
          'flex min-h-0 w-full flex-col gap-[1cqmin]',
          revealed && 'motion-safe:animate-pop',
        )}
      >
        {reveal.terms.map(({ player, team, term, points }) => (
          <li
            key={player}
            data-team={team}
            className="panel grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] items-baseline gap-x-[2cqmin] rounded-[1.6cqmin] px-[2.4cqmin] py-[1cqmin]"
          >
            <span
              className={cn(
                'font-display text-round-tile tracking-wide wrap-anywhere uppercase',
                TEAM_COLOURS[team].name,
              )}
            >
              {player}
            </span>
            <span className="font-display text-round-answer wrap-anywhere text-gold">{term}</span>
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
