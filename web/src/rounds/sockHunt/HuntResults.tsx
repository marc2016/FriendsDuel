import type { SockHuntView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, catchText, pointsText, ranked } from './sockHuntText'

const SHOWN = 3

const TEXT_COLOURS = { RED: 'text-team-red', BLUE: 'text-team-blue' } as const

/** The best hunters, the viewer too, and what the hunt brings the two teams. */
export function HuntResults({ view, large }: { view: SockHuntView; large?: boolean }) {
  const rows = ranked(view.hunters)
    .map((hunter, index) => ({ ...hunter, place: index + 1 }))
    .filter(({ place, nickname }) => place <= SHOWN || nickname === view.me)
  return (
    <section
      data-stage-panel
      aria-label="Ergebnis"
      className={cn('panel-lit flex flex-col gap-1 p-3', large && 'p-[2cqmin] text-round-line')}
    >
      <ol className="flex flex-col gap-1">
        {rows.map((hunter) => (
          <li key={hunter.nickname} className="flex flex-wrap justify-between gap-x-4">
            <span data-stage-text>
              {hunter.place}.{' '}
              <span className={cn('font-display', TEXT_COLOURS[hunter.team])}>
                {hunter.nickname}
              </span>{' '}
              · {catchText(hunter)}
            </span>
            <span data-stage-text className="font-display">
              {pointsText(hunter.points)}
            </span>
          </li>
        ))}
      </ol>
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
