import type { WhoAmIReveal } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { roundPointsText } from '@/rounds/whoAmI/roundPointsText'

export function Reveal({ reveal }: { reveal: WhoAmIReveal }) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 text-center">
      <h3 aria-hidden className="text-[1.25em] font-extrabold">
        Auflösung
      </h3>
      <ul aria-label="Auflösung" className="flex flex-col gap-1">
        {reveal.terms.map(({ player, team, term, points }) => (
          <li
            key={player}
            data-team={team}
            className="panel-quiet grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] gap-x-2 rounded-lg text-left md:text-xl px-[0.75em] py-[0.25em]"
          >
            <span className={cn('font-semibold wrap-anywhere', TEAM_COLOURS[team].name)}>
              {player}
            </span>
            <span className="font-extrabold wrap-anywhere">{term}</span>
            <span>{points} Punkte</span>
          </li>
        ))}
      </ul>
      <p className="font-semibold">{roundPointsText(reveal)}</p>
    </div>
  )
}
