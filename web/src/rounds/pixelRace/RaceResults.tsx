import type { PixelRaceView, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, pointsText } from './pixelRaceText'

const TEAM_COLOURS: Record<Team, string> = { RED: 'text-team-red', BLUE: 'text-team-blue' }

/** Who came in where, and the average of each team. */
export function RaceResults({ view, large }: { view: PixelRaceView; large?: boolean }) {
  const places = [...view.picture.cars].sort((one, other) => one.place - other.place)
  return (
    <section
      data-stage-panel
      aria-label="Ergebnis"
      className={cn(
        'panel-lit flex flex-col gap-2 p-3',
        large && 'min-h-0 flex-1 justify-center gap-[3cqmin] p-[2cqmin] text-round-line',
        large && places.length <= 6 && 'text-round-answer',
      )}
    >
      <ol
        className={cn(
          'grid gap-x-6 gap-y-1',
          large && 'gap-y-[1.5cqmin]',
          places.length > 6 ? 'grid-cols-2' : large && 'mx-auto w-3/4',
        )}
      >
        {places.map(({ number, place, finished }) => {
          const driver = view.drivers.find((each) => each.number === number)!
          return (
            <li key={number} className="flex min-w-0 items-baseline gap-2">
              <span data-stage-text className="w-[2em] shrink-0 font-display text-gold">
                {place}.
              </span>
              <span
                data-stage-text
                className={cn(
                  'min-w-0 flex-1 truncate',
                  driver.nickname === view.me ? 'text-gold' : TEAM_COLOURS[driver.team],
                )}
              >
                {driver.nickname}
              </span>
              {!finished && (
                <span data-stage-text className="shrink-0 text-muted-foreground">
                  unterwegs
                </span>
              )}
              <span data-stage-text className="shrink-0 font-display">
                {places.length - place + 1}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="flex flex-wrap justify-center gap-x-6 font-display">
        <span data-stage-text>Durchschnitt:</span>
        {(['RED', 'BLUE'] as const).map((team) => (
          <span key={team} data-stage-text className={TEAM_COLOURS[team]}>
            {TEAM_NAMES[team]} {pointsText(view.points[team] ?? 0)}
          </span>
        ))}
      </p>
    </section>
  )
}
