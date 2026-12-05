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
            'flex min-h-[7cqmin] items-center gap-[1.4cqmin] overflow-hidden rounded-[1.4cqmin] border-[0.4cqmin] border-ink bg-[linear-gradient(#3157e0,#1c2f8a_55%,#121f66)] py-[0.6cqmin] pr-[1.6cqmin] pl-[1cqmin] font-display text-[3.6cqmin] leading-tight tracking-wide text-white uppercase shadow-[inset_0_0.3cqmin_0_rgb(255_255_255/0.25),0_0.6cqmin_0_var(--ink)]',
            shown && 'motion-safe:animate-flip-in',
          )}
        >
          <span
            aria-hidden
            className="grid size-[5cqmin] shrink-0 place-items-center rounded-full bg-gold/90 text-[3cqmin] leading-none text-ink"
          >
            {LETTERS[index]}
          </span>
          <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">{title}</span>
        </li>
      ))}
    </ul>
  )
}
