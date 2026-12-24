import type { ConfettiBombView } from '@/generated/messages'
import { useLook } from '@/looks/lookContext'
import { cn } from '@/lib/utils'
import { BombClock } from '@/rounds/confettiBomb/BombClock'
import { solvedLine } from '@/rounds/confettiBomb/confettiBombText'
import type { SignalAt } from '@/rounds/roundTypes'

const CANNONS = [
  { x: 26, fill: 'fill-bomb-red' },
  { x: 66, fill: 'fill-bomb-yellow' },
  { x: 106, fill: 'fill-bomb-blue' },
]
const PAPER = [
  'fill-bomb-snow',
  'fill-bomb-purple',
  'fill-bomb-red',
  'fill-bomb-blue',
  'fill-bomb-yellow',
  'fill-bomb-green',
]

/**
 * The back of the bomb for everybody: three confetti cannons on a box with the clock and a lamp for
 * each module. Nothing of the front is here.
 */
export function BombBack({
  view,
  clockEnd,
  className,
}: {
  view: ConfettiBombView
  clockEnd: SignalAt
  className?: string
}) {
  const soft = useLook() === 'animated'
  const round = (radius: number) => (soft ? radius : 0)
  return (
    <div
      role="img"
      aria-label={`Die Rückseite der Bombe: ${solvedLine(view)}`}
      className={cn('relative aspect-[160/110] [container-type:size]', className)}
    >
      <svg
        viewBox="0 0 160 110"
        shapeRendering={soft ? undefined : 'crispEdges'}
        className="absolute inset-0 size-full"
      >
        {CANNONS.map(({ x, fill }, cannon) => (
          <g key={x}>
            {PAPER.map((paper, piece) => (
              <rect
                key={paper}
                x={x + 2 + piece * 4}
                y={8 - ((piece * 5 + cannon * 3) % 7)}
                width="3"
                height="3"
                rx={round(1.5)}
                className={paper}
              />
            ))}
            <rect x={x - 2} y="11" width="32" height="8" rx={round(4)} className="fill-ink" />
            <rect x={x} y="12" width="28" height="5" rx={round(2.5)} className={fill} />
            <rect x={x} y="17" width="28" height="20" className="fill-ink" />
            <rect x={x + 2} y="19" width="24" height="18" className={fill} />
            <rect x={x + 16} y="19" width="10" height="18" rx={round(3)} className="fill-ink/30" />
          </g>
        ))}
        <rect x="14" y="36" width="132" height="64" rx={round(9)} className="fill-ink" />
        <rect x="16" y="38" width="128" height="60" rx={round(7)} className="fill-secondary" />
        {[40, 90].map((y) => (
          <g key={y}>
            <rect x="16" y={y} width="128" height="6" className="fill-ink" />
            {Array.from({ length: 12 }, (_, stripe) => (
              <rect
                key={stripe}
                x={18 + stripe * 11}
                y={y}
                width="5"
                height="6"
                transform={soft ? `skewX(-20) translate(${(y + 3) * 0.364} 0)` : undefined}
                className="fill-bomb-yellow"
              />
            ))}
          </g>
        ))}
        <rect x="46" y="49" width="68" height="22" rx={round(6)} className="fill-ink" />
        <rect x="2" y="100" width="156" height="5" rx={round(2.5)} className="fill-ink" />
        <rect
          x="2"
          y="101"
          width="156"
          height="3"
          rx={round(1.5)}
          className="fill-bomb-paper-accent"
        />
      </svg>
      <p className="absolute top-[44.5%] left-[28.75%] flex h-[20%] w-[42.5%] items-center justify-center font-display text-[17cqh] leading-none text-bomb-red">
        <BombClock end={clockEnd} />
      </p>
      <ol
        aria-label="Module"
        className="absolute top-[68%] left-[14%] flex h-[9%] w-[72%] justify-center gap-[3%]"
      >
        {Array.from({ length: view.modules }, (_, module) => {
          const state =
            module < view.solved ? 'solved' : module === view.solved ? 'current' : 'waiting'
          return (
            <li
              key={module}
              data-state={state}
              className={cn(
                'aspect-square h-full border-2 border-ink in-data-[look=animated]:rounded-full',
                state === 'solved' && 'bg-bomb-green',
                state === 'current' && 'bg-bomb-yellow',
                state === 'waiting' && 'bg-ink/60',
              )}
            />
          )
        })}
      </ol>
    </div>
  )
}
