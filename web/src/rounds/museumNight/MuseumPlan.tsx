import { useCallback, useEffect, useRef } from 'react'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'
import { MUSEUM_PALETTE } from '@/looks/museumNight/palette'
import { MUSEUM } from './game/museum'
import type { MuseumWatch } from './game/MuseumWatch'
import { startMuseumPlan } from './game/museum3d'
import { useWatched } from './useMuseumWatch'

type Dot = { nickname: string; x: number; y: number; guards: boolean }

const DOT = 26

/** The whole building small, with the pictures, the exits and everybody this device knows of. */
export function MuseumPlan({
  watch,
  me,
  className,
}: {
  watch: MuseumWatch
  me: string | null
  className?: string
}) {
  const soft = useLook() === 'animated'
  const in3d = useFieldIn3d('museumNight')
  const plan = useRef<SVGSVGElement>(null)
  useEffect(() => (in3d ? startMuseumPlan(plan.current!, watch, me) : undefined), [in3d, watch, me])
  const known = useWatched(
    useCallback(
      () =>
        JSON.stringify(
          watch.figures().map(({ nickname, x, y, guards }) => ({
            nickname,
            x: Math.round(x),
            y: Math.round(y),
            guards,
          })),
        ),
      [watch],
    ),
  )
  const { all, empty } = watch.places()

  return (
    <svg
      ref={plan}
      role="img"
      aria-label="Kleiner Plan"
      viewBox={`0 0 ${MUSEUM.width} ${MUSEUM.height}`}
      shapeRendering={soft ? undefined : 'crispEdges'}
      className={className}
    >
      <rect width={MUSEUM.width} height={MUSEUM.height} fill={MUSEUM_PALETTE.planFloor} />
      {MUSEUM.walls.map((wall, index) => (
        <rect key={index} {...wall} fill={MUSEUM_PALETTE.planWall} />
      ))}
      {MUSEUM.exits.map(({ x }) => (
        <rect key={x} x={x - 34} y={442} width={68} height={38} fill={MUSEUM_PALETTE.exit} />
      ))}
      {all.map((place) => {
        const { x, y } = MUSEUM.places[place]
        const gone = empty.includes(place)
        return (
          <rect
            key={place}
            data-testid={gone ? 'plan-gone' : 'plan-picture'}
            x={x - 11}
            y={y - 24}
            width={22}
            height={22}
            rx={soft ? 5 : 0}
            fill={gone ? MUSEUM_PALETTE.planGone : MUSEUM_PALETTE.planPicture}
          />
        )
      })}
      {(JSON.parse(known) as Dot[]).map(({ nickname, x, y, guards }) => (
        <rect
          key={nickname}
          data-testid="plan-dot"
          x={x - DOT / 2}
          y={y - DOT / 2}
          width={DOT}
          height={DOT}
          rx={soft ? DOT / 2 : 0}
          stroke={nickname === me ? MUSEUM_PALETTE.alarm : MUSEUM_PALETTE.textEdge}
          strokeWidth={6}
          fill={guards ? MUSEUM_PALETTE.planGuard : MUSEUM_PALETTE.planSneaker}
        />
      ))}
    </svg>
  )
}
