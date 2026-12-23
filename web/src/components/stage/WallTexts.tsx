import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// A longer question gets smaller letters on the broad wall, so that it keeps to four lines.
const LONG_QUESTION = 70

/** The line above the question on the wall of the TV: which question it is and what happens now. */
export function WallCaption({ children }: { children: ReactNode }) {
  return (
    <p className="stage-caption text-[3cqmin] font-semibold tracking-[0.2em] text-muted-foreground uppercase wide-wall:mx-auto wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)] wide-wall:leading-none wide-wall:tracking-normal wide-wall:normal-case">
      {children}
    </p>
  )
}

type WallQuestionProps = {
  children: string | null
  /** `asked` fills the broad wall, `heading` leaves room for what is below, `line` leaves most. */
  size: 'asked' | 'heading' | 'line'
  /** The size on the tall wall between the teams. */
  className: string
}

/** The question on the wall of the TV: a panel on the tall wall, bare letters on the broad one. */
export function WallQuestion({ children, size, className }: WallQuestionProps) {
  return (
    <h2
      className={cn(
        'panel line-clamp-3 shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display leading-[1.15] wrap-anywhere text-foreground wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:shadow-none',
        className,
        size === 'line' && 'wide-wall:text-[max(1rem,var(--studio-pixel)*6.4)]',
        size === 'heading' && 'wide-wall:text-[max(1rem,var(--studio-pixel)*9.6)]',
        size === 'asked' && [
          'wide-wall:my-auto wide-wall:line-clamp-4',
          (children ?? '').length > LONG_QUESTION
            ? 'wide-wall:text-[max(1.25rem,var(--studio-pixel)*12.8)]'
            : 'wide-wall:text-[max(1.25rem,var(--studio-pixel)*19.2)]',
        ],
      )}
    >
      {children}
    </h2>
  )
}

/** How many are done, on the broad wall alone; the lamps at the desks below tell who. */
export function WallDone({ done, players }: { done: number; players: number }) {
  return (
    <p
      aria-hidden="true"
      className="hidden shrink-0 text-center text-[max(1rem,var(--studio-pixel)*9.6)] leading-none text-(--lamp-lit) wide-wall:block"
    >
      {done} von {players} sind fertig
    </p>
  )
}
