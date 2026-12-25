import type { CSSProperties, ReactNode } from 'react'
import type { Team } from '@/generated/messages'
import { useLook } from '@/looks/lookContext'
import { MAP_PIN_PALETTE as COLOURS } from '@/looks/mapPinPalette'
import { cn } from '@/lib/utils'
import { placeOnMap, type MapPosition } from '@/rounds/mapPin/germanyMap'

/** Stands with the middle of its lower edge on the position. */
function OnMap({
  at,
  className,
  style,
  children,
}: {
  at: MapPosition
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const { x, y } = placeOnMap(at)
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
    >
      <span
        className={cn('absolute bottom-0 left-0 block origin-bottom', className)}
        style={{ translate: '-50% 0', ...style }}
      >
        {children}
      </span>
    </span>
  )
}

/** Lets a marker pop up a little later than the reveal; without a delay it simply stands there. */
const popping = (delay?: number): { className?: string; style?: CSSProperties } =>
  delay === undefined
    ? {}
    : {
        className: 'motion-safe:animate-pop',
        style: { animationDelay: `${delay}ms`, animationFillMode: 'backwards' },
      }

/** A pin whose tip is on the position, with its place in the ranking on the head. */
export function Pin({
  at,
  team,
  rank,
  delay,
}: {
  at: MapPosition
  /** Without a team it is the own pin before the reveal. */
  team?: Team
  rank?: number
  delay?: number
}) {
  const colour = team === undefined ? COLOURS.own : team === 'RED' ? COLOURS.red : COLOURS.blue
  const { className, style } = popping(delay)
  const soft = useLook() === 'animated'
  return (
    <OnMap at={at} className={cn('w-[max(1.25rem,6.4cqw)]', className)} style={style}>
      {soft ? (
        <svg viewBox="0 0 9 14" className="block w-full">
          <path
            d="M4.5 14C3.8 11.2 0 8.6 0 4.5a4.5 4.5 0 0 1 9 0C9 8.6 5.2 11.2 4.5 14z"
            fill={COLOURS.outline}
          />
          <circle cx={4.5} cy={4.5} r={3.6} fill={colour} />
          {rank === undefined && <circle cx={3.2} cy={3.1} r={0.9} fill={COLOURS.shine} />}
        </svg>
      ) : (
        <svg viewBox="0 0 9 14" shapeRendering="crispEdges" className="block w-full">
          <path
            d="M2 0h5v1h1v1h1v5h-1v1h-1v1h-1v3h-1v2h-1v-2h-1v-3h-1v-1h-1v-1h-1v-5h1v-1h1z"
            fill={COLOURS.outline}
          />
          <path d="M2 1h5v1h1v5h-1v1h-5v-1h-1v-5h1z" fill={colour} />
          {rank === undefined && <path d="M2 2h2v1h-1v1h-1z" fill={COLOURS.shine} />}
        </svg>
      )}
      {rank !== undefined && (
        <span
          className="absolute inset-x-0 top-0 flex h-[64%] items-center justify-center font-display text-[max(0.875rem,4.4cqw)] leading-none"
          style={{ color: COLOURS.outline }}
        >
          {rank}
        </span>
      )}
    </OnMap>
  )
}

/** The golden flag on the place that was asked for. */
export function Goal({ at, delay }: { at: MapPosition; delay?: number }) {
  const { className, style } = popping(delay)
  const soft = useLook() === 'animated'
  return (
    <OnMap
      at={at}
      className={cn('w-[max(1.75rem,9cqw)]', className)}
      style={{ marginLeft: 0, ...style }}
    >
      {soft ? (
        <svg viewBox="0 0 13 16" className="block w-full">
          <path
            d="M6.5 1.2v14M6.5 1.8C8.5 0.6 10 3 12.2 1.8V7C10 8.2 8.5 5.8 6.5 7z"
            fill={COLOURS.goal}
            stroke={COLOURS.outline}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M6.5 1.2v14" stroke={COLOURS.pole} strokeWidth={0.8} strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 13 16" shapeRendering="crispEdges" className="block w-full">
          <path d="M5 0h8v9h-5v7h-3z" fill={COLOURS.outline} />
          <path d="M6 1h1v14h-1z" fill={COLOURS.pole} />
          <path d="M7 1h5v3h-1v1h1v3h-5z" fill={COLOURS.goal} />
          <path d="M7 7h5v1h-5z" fill={COLOURS.goalShade} />
        </svg>
      )}
    </OnMap>
  )
}

/** The lines from the pins to the place. */
export function Distances({
  from,
  to,
  delay,
}: {
  from: (MapPosition & { nickname: string; team: Team })[]
  to: MapPosition
  delay?: number
}) {
  const goal = placeOnMap(to)
  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full',
        delay !== undefined && 'motion-safe:animate-map-lines',
      )}
      style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
    >
      {from.map(({ nickname, team, ...at }) => {
        const pin = placeOnMap(at)
        return (
          <line
            key={nickname}
            x1={pin.x}
            y1={pin.y}
            x2={goal.x}
            y2={goal.y}
            stroke={team === 'RED' ? COLOURS.red : COLOURS.blue}
            strokeWidth={3}
            strokeDasharray="6 5"
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
    </svg>
  )
}
