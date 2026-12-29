import type { TowerDefenseView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLatestBreakthrough } from '@/rounds/towerDefense/towerDefenseEffects'

/** Breakthroughs of both teams, red left, blue right. */
export function Breakthroughs({ view, className }: { view: TowerDefenseView; className?: string }) {
  const latest = useLatestBreakthrough()
  return (
    <p
      data-stage-spot="breakthroughs"
      aria-label={`Durchbrüche: Rot ${view.breakthroughs.RED ?? 0}, Blau ${view.breakthroughs.BLUE ?? 0}`}
      className={cn('flex items-baseline justify-center gap-[0.4em] font-display', className)}
    >
      <span
        key={`red-${latest}`}
        className="show-number text-team-red-soft motion-safe:animate-pop"
      >
        {view.breakthroughs.RED ?? 0}
      </span>
      <span aria-hidden>:</span>
      <span
        key={`blue-${latest}`}
        className="show-number text-team-blue-soft motion-safe:animate-pop"
      >
        {view.breakthroughs.BLUE ?? 0}
      </span>
    </p>
  )
}
