import { HIDE_AND_SEEK_PALETTE } from '@/looks/hideAndSeekWorld/palette'
import { useEffect, useRef, useState } from 'react'
import type { Thing, WorldEdge } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { COSTUME_ART } from '@/looks/hideAndSeekWorld/costumeArt'
import { drawGround } from '@/looks/hideAndSeekWorld/ground'
import { PROP_ART, type Paint } from '@/looks/hideAndSeekWorld/propArt'
import type { Watch } from './world/Watch'
import type { Point } from '@/rounds/moving/worldMap'
import { WORLD, openPart } from './world/worldMap'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'
import { useFieldIn3d } from '@/looks/stage3d/fields'
import { startWorldMap } from './world/world3d'

const DOT_MILLIS = 100

type Dot = Point & { nickname: string; mine: boolean; seeks: boolean }

/** Draws the ground and everything on it, things further down in front of the others. */
export function paintWorld(context: CanvasRenderingContext2D, things: Thing[]) {
  const painterAt =
    (left: number, top: number): Paint =>
    (x, y, width, height, colour) => {
      context.fillStyle = colour
      context.fillRect(x + left, y + top, width, height)
    }
  drawGround(painterAt(0, 0), WORLD)
  const standing = [
    ...WORLD.props.map(({ kind, x, y, color }) => ({ art: PROP_ART[kind], x, y, color })),
    ...things.map(({ kind, x, y }) => ({ art: COSTUME_ART[kind], x, y, color: undefined })),
  ]
  standing
    .sort((one, other) => one.y - other.y)
    .forEach(({ art, x, y, color }) =>
      art.draw(painterAt(x, y), color ?? HIDE_AND_SEEK_PALETTE.plain),
    )
}

type WorldOverviewProps = {
  edge: WorldEdge
  /** What stands elsewhere in every half; without, only the fixed part of the world. */
  things?: Thing[]
  /** Whose figures move on the map as dots. */
  watch?: Watch
  me?: string | null
  label: string
  className?: string
}

/** The whole open part of the world at once. */
export function WorldOverview({
  edge,
  things,
  watch,
  me = null,
  label,
  className,
}: WorldOverviewProps) {
  const look = useLook()
  const in3d = useFieldIn3d('hideAndSeek')
  const map = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [dots, setDots] = useState<Dot[]>([])
  const open = openPart(edge)
  const drawn = JSON.stringify([things ?? [], edge])

  useEffect(() => {
    if (in3d) {
      const [thingsNow, edgeNow] = JSON.parse(drawn) as [Thing[], WorldEdge]
      return startWorldMap(map.current!, thingsNow, edgeNow, watch, me)
    }
    const [thingsNow, edgeNow] = JSON.parse(drawn) as [Thing[], WorldEdge]
    const { x, y, width, height } = openPart(edgeNow)
    drawPicture(canvas.current, { width, height }, look === 'animated', (context) => {
      context.setTransform(1, 0, 0, 1, -x, -y)
      paintWorld(context, thingsNow)
    })
  }, [look, in3d, drawn, watch, me])

  useEffect(() => {
    if (!watch) {
      return
    }
    const moving = setInterval(
      () =>
        setDots(
          watch.figures().map(({ nickname, x, y, seeks }) => ({
            nickname,
            x: Math.round(x),
            y: Math.round(y),
            seeks,
            mine: nickname === me,
          })),
        ),
      DOT_MILLIS,
    )
    return () => clearInterval(moving)
  }, [watch, me])

  return (
    <div
      ref={map}
      role="img"
      aria-label={label}
      className={cn('relative', className)}
      style={{ aspectRatio: `${open.width} / ${open.height}` }}
    >
      <canvas ref={canvas} width={open.width} height={open.height} className="block size-full" />
      {watch &&
        dots.map(({ nickname, x, y, mine, seeks }) => (
          <span
            key={nickname}
            data-testid="map-dot"
            className={cn(
              'absolute size-2.5 -translate-1/2 border-2 in-data-[look=animated]:rounded-full',
              mine && 'bg-gold',
            )}
            style={{
              borderColor: HIDE_AND_SEEK_PALETTE.textEdge,
              backgroundColor: mine
                ? undefined
                : seeks
                  ? HIDE_AND_SEEK_PALETTE.seekerDot
                  : HIDE_AND_SEEK_PALETTE.hiderDot,
              left: `${((x - open.x) / open.width) * 100}%`,
              top: `${((y - open.y) / open.height) * 100}%`,
            }}
          />
        ))}
    </div>
  )
}
