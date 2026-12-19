import type { TapRaceView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, averageOf, formatAverage, winnersLine } from '@/rounds/tapRace/tapRaceText'

/** The board after a heat: places with race points or the winner of the heat, and the standing. */
export function HeatBoard({
  view,
  large = false,
  popping = false,
}: {
  view: TapRaceView
  large?: boolean
  popping?: boolean
}) {
  const final = view.phase !== 'heatResult'
  return (
    <section
      aria-label={final ? 'Endergebnis' : `Ergebnis Lauf ${view.heat}`}
      className={cn(
        'panel flex min-h-0 flex-col gap-2 p-3',
        large && 'gap-[1.5cqmin] p-[2cqmin] text-round-detail',
        popping && 'motion-safe:animate-pop',
      )}
    >
      <h3 className={cn('font-display uppercase', large ? 'text-round-answer' : 'text-xl')}>
        {final ? winnersLine(view.winners) : `Ergebnis Lauf ${view.heat}`}
      </h3>
      {!final && view.mode === 'solo' && (
        <ol className="flex flex-col gap-1">
          {view.places.map((place) => (
            <li key={place.owner} className="flex justify-between gap-2">
              <span className={place.team === 'RED' ? 'text-team-red' : 'text-team-blue'}>
                {place.place}. {place.owner}
              </span>
              <span>+{place.racePoints}</span>
            </li>
          ))}
        </ol>
      )}
      {!final && view.mode === 'relay' && (
        <p>{winnersLine(view.heatWinners).replace('gewinnt', 'gewinnt den Lauf')}</p>
      )}
      <p className="text-muted-foreground">
        {view.mode === 'solo'
          ? `Schnitt: Rot ${formatAverage(averageOf(view, 'RED'))} · Blau ${formatAverage(averageOf(view, 'BLUE'))}`
          : `Gewonnene Läufe: ${view.standings.map((each) => `${TEAM_NAMES[each.team]} ${each.points}`).join(' · ')}`}
      </p>
    </section>
  )
}
