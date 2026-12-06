import { cn } from '@/lib/utils'

const STROKES = 'M22 22 78 78M78 22 22 78'

// With an outline, the cross gets a dark rim so it stands out over the board.
export function Cross({ className, outlined = false }: { className?: string; outlined?: boolean }) {
  return (
    <svg
      data-testid="cross"
      aria-hidden
      viewBox="0 0 100 100"
      className={cn('size-full', className)}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={20}
    >
      {outlined && <path d={STROKES} stroke="var(--outline)" strokeWidth={30} />}
      <path d={STROKES} />
    </svg>
  )
}
