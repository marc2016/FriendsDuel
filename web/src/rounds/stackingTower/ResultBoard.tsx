import type { StackingTowerView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { TEAM_NAMES, heightLine, winnersLine } from '@/rounds/stackingTower/stackingTowerText'

/** Both towers' height, perfect bricks and points, and who wins. */
export function ResultBoard({ view, large }: { view: StackingTowerView; large?: boolean }) {
  return (
    <section
      aria-label="Ergebnis"
      className={cn('panel-lit flex flex-col gap-2 p-4 text-center', large && 'text-round-detail')}
    >
      <p className={cn('font-display text-gold', large ? 'text-round-label' : 'text-3xl')}>
        {winnersLine(view.winners)}
      </p>
      <ul className="grid grid-cols-2 gap-2">
        {view.towers.map((tower, index) => (
          <li
            key={tower.team}
            className={tower.team === 'RED' ? 'text-team-red' : 'text-team-blue'}
          >
            <span className="block font-display">{TEAM_NAMES[tower.team]}</span>
            <span className="block">{heightLine(tower)}</span>
            <span className="block">
              {tower.perfect === 1 ? '1 perfekter Stein' : `${tower.perfect} perfekte Steine`}
            </span>
            {view.points[index] !== undefined && (
              <span className="block font-display">+{view.points[index]}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
