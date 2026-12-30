import type { HalfResult } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, otherTeam } from './hideAndSeekText'

/** What each finished half brought the two teams. */
export function HalfResults({ results, large }: { results: HalfResult[]; large?: boolean }) {
  return (
    <section
      data-stage-panel
      aria-label="Ergebnis"
      className={cn('panel-lit flex flex-col gap-2 p-3', large && 'p-[2cqmin] text-round-line')}
    >
      {results.map(({ seekers, found, hidden, points }, index) => (
        <p key={index} className="flex flex-wrap justify-between gap-x-4">
          <span data-stage-text>
            {index + 1}. Hälfte: {TEAM_NAMES[seekers]} findet {found} von {hidden}
          </span>
          <span className="font-display">
            {[seekers, otherTeam(seekers)].map((team) => (
              <span
                key={team}
                data-stage-text
                className={cn('ml-3', team === 'RED' ? 'text-team-red' : 'text-team-blue')}
              >
                {TEAM_NAMES[team]} +{points[team] ?? 0}
              </span>
            ))}
          </span>
        </p>
      ))}
    </section>
  )
}
