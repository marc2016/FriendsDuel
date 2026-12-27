import type { IslandDuelView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, housesOf, pointsText } from './islandText'

/** What each team has built and what the duel brings it. */
export function IslandResults({ view }: { view: IslandDuelView }) {
  return (
    <section aria-label="Ergebnis" className="grid grid-cols-2 gap-2">
      {view.teams.map(({ team, points, longestRoad, longRoad }) => {
        const { villages, castles } = housesOf(view, team)
        return (
          <div
            key={team}
            className={cn('panel-lit border-l-6 border-(--team) p-2', TEAM_COLOURS[team].team)}
          >
            <p className="font-display">
              {TEAM_NAMES[team]}: {points}
            </p>
            <p className="text-sm">
              Dörfer {villages}, Burgen {castles}
            </p>
            <p className="text-sm">
              Straße {longestRoad}
              {longRoad && ' (+2)'}
            </p>
            <p className="font-display text-gold">+{pointsText(view.roundPoints?.[team] ?? 0)}</p>
          </div>
        )
      })}
    </section>
  )
}
