import type { SnowballFightView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, averageText, hitsText, pointsText, ranked } from './snowballFightText'

const SHOWN = 3

const TEXT_COLOURS = { RED: 'text-team-red', BLUE: 'text-team-blue' } as const

/** The best throwers, the viewer too, and what the fight brings the two teams. */
export function FightResults({ view, large }: { view: SnowballFightView; large?: boolean }) {
  const rows = ranked(view.throwers)
    .map((thrower, index) => ({ ...thrower, place: index + 1 }))
    .filter(({ place, nickname }) => place <= SHOWN || nickname === view.me)
  const average = averageText(view)
  return (
    <section
      data-stage-panel
      aria-label="Ergebnis"
      className={cn('panel-lit flex flex-col gap-1 p-3', large && 'p-[2cqmin] text-round-line')}
    >
      <ol className="flex flex-col gap-1">
        {rows.map((thrower) => (
          <li key={thrower.nickname} className="flex flex-wrap justify-between gap-x-4">
            <span data-stage-text>
              {thrower.place}.{' '}
              <span className={cn('font-display', TEXT_COLOURS[thrower.team])}>
                {thrower.nickname}
              </span>{' '}
              · {hitsText(thrower.hits)}
            </span>
            <span data-stage-text className="font-display">
              {pointsText(thrower.points)}
            </span>
          </li>
        ))}
      </ol>
      {average && (
        <p data-stage-text className="text-center">
          {average}
        </p>
      )}
      {view.roundPoints && (
        <p className="mt-1 flex justify-center gap-6 font-display">
          {(['RED', 'BLUE'] as const).map((team) => (
            <span key={team} data-stage-text className={TEXT_COLOURS[team]}>
              {TEAM_NAMES[team]} +{view.roundPoints?.[team] ?? 0}
            </span>
          ))}
        </p>
      )}
    </section>
  )
}
