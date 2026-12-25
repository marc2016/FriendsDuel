import { useLook } from '@/looks/lookContext'
import { softPath } from '@/looks/softPath'
import { cn } from '@/lib/utils'

type PixelSignProps = {
  /** One text for each row, with # for every filled cell. */
  rows: string[]
  /** What the sign shows; without, it is decoration. */
  label?: string
  className?: string
}

/** A small sign drawn from cells in the current text colour, square or round as the look has it. */
export function PixelSign({ rows, label, className }: PixelSignProps) {
  const look = useLook()
  const soft = look === 'animated'
  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering={soft ? undefined : 'crispEdges'}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      className={cn('fill-current', className)}
    >
      {soft ? (
        <path d={softPath(rows, (cell) => cell === '#')} />
      ) : (
        rows.flatMap((row, y) =>
          [...row].map((cell, x) =>
            cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null,
          ),
        )
      )}
    </svg>
  )
}
