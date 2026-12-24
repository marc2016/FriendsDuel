import { cn } from '@/lib/utils'

// Each arrow stands in the gap between two cards, at the side its step is reached from.
const SHAPES = {
  right:
    'top-1/2 right-full h-[5cqmin] w-[2.4cqmin] -translate-x-[0.8cqmin] -translate-y-1/2 [clip-path:polygon(0_0,100%_50%,0_100%)]',
  left: 'top-1/2 left-full h-[5cqmin] w-[2.4cqmin] translate-x-[0.8cqmin] -translate-y-1/2 [clip-path:polygon(100%_0,100%_100%,0_50%)]',
  down: 'bottom-full h-[2.4cqmin] w-[5cqmin] -translate-x-1/2 -translate-y-[0.8cqmin] [clip-path:polygon(0_0,100%_0,50%_100%)]',
}

type StepArrowProps = {
  direction: keyof typeof SHAPES
  /** Where along the edge of the card an arrow down stands. */
  className?: string
}

/** Leads from the step before to this one. */
export function StepArrow({ direction, className }: StepArrowProps) {
  return (
    <span
      aria-hidden
      data-arrow={direction}
      className={cn('absolute bg-gold', SHAPES[direction], className)}
    />
  )
}
