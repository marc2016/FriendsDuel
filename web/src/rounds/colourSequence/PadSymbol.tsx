import type { Pad } from '@/generated/messages'
import { cn } from '@/lib/utils'

// 7 x 7 pixel signs, so a field is known without its colour.
const SIGNS: Record<Pad, string[]> = {
  RED: ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '.......'],
  BLUE: ['.......', '.#####.', '.#...#.', '.#...#.', '.#...#.', '.#####.', '.......'],
  GREEN: ['...#...', '...#...', '...#...', '#######', '...#...', '...#...', '...#...'],
  YELLOW: ['...#...', '..###..', '.#####.', '#######', '.#####.', '..###..', '...#...'],
}

/** The square-edged pixel sign of a field, in the current text colour. */
export function PadSymbol({ pad, className }: { pad: Pad; className?: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn('fill-current', className)}
    >
      {SIGNS[pad].flatMap((row, y) =>
        row
          .split('')
          .map((cell, x) =>
            cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
          ),
      )}
    </svg>
  )
}
