import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { GAME_LEVELS, LEVEL_LABELS, NO_FILTER, type GameFilter } from '@/rounds/gameFilter'

type GameFilterBarProps = {
  filter: GameFilter
  onFilter: (filter: GameFilter) => void
  /** How many games match the filter. */
  found: number
  className?: string
}

/** Searches the games and narrows them down to one level (issue 80). */
export function GameFilterBar({ filter, onFilter, found, className }: GameFilterBarProps) {
  return (
    <search className={cn('@container flex flex-col gap-3', className)}>
      <Input
        type="search"
        aria-label="Spiel suchen"
        placeholder="Spiel suchen"
        autoComplete="off"
        value={filter.search}
        onChange={(event) => onFilter({ ...filter, search: event.target.value })}
      />
      <div
        role="group"
        aria-label="Schwierigkeit"
        className="grid grid-cols-2 gap-2 @xs:grid-cols-4"
      >
        {[undefined, ...GAME_LEVELS].map((level) => (
          <Button
            key={level ?? 'ALL'}
            className="px-2"
            variant={filter.level === level ? 'default' : 'secondary'}
            aria-pressed={filter.level === level}
            onClick={() => onFilter({ ...filter, level })}
          >
            {level ? LEVEL_LABELS[level] : 'Alle'}
          </Button>
        ))}
      </div>
      <p aria-live="polite" className={cn('text-center', found > 0 && 'sr-only')}>
        {found === 0 ? 'Kein Spiel passt dazu.' : found === 1 ? '1 Spiel' : `${found} Spiele`}
      </p>
      {found === 0 && (
        <Button variant="secondary" className="self-center" onClick={() => onFilter(NO_FILTER)}>
          Alle Spiele zeigen
        </Button>
      )}
    </search>
  )
}
