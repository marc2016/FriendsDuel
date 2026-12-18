import { cn } from '@/lib/utils'
import { usePosterShowMoment } from '@/rounds/poster/posterEffects'

const LETTERS = 'ABCDEF'
const DELAY_PER_TILE_MILLIS = 180

// The titles of the help as answer tiles of a show, flipping open one after another.
export function HelpTiles({ options }: { options: string[] }) {
  const shown = usePosterShowMoment('helpShown')
  return (
    <ul
      aria-label="Hilfe"
      className={cn(
        'grid gap-x-[1.6cqmin] gap-y-[1.2cqmin] [perspective:150cqmin]',
        options.length > 4 ? 'grid-cols-2' : 'grid-cols-1',
      )}
    >
      {options.map((title, index) => (
        <li
          key={shown ? `${title}-${shown.id}` : title}
          style={shown ? { animationDelay: `${index * DELAY_PER_TILE_MILLIS}ms` } : undefined}
          className={cn(
            'panel-quiet flex min-h-[7cqmin] items-center gap-[1.4cqmin] overflow-hidden rounded-[1.4cqmin] py-[0.6cqmin] pr-[1.6cqmin] pl-[1cqmin] font-display text-round-tile leading-tight tracking-wide text-foreground uppercase',
            shown && 'motion-safe:animate-flip-in',
          )}
        >
          <span
            aria-hidden
            className="grid size-[5cqmin] shrink-0 place-items-center rounded-full bg-gold text-round-line leading-none text-primary-foreground"
          >
            {LETTERS[index]}
          </span>
          <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">{title}</span>
        </li>
      ))}
    </ul>
  )
}
