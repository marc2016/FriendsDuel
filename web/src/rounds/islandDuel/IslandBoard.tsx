import { useEffect, useRef, type ReactNode } from 'react'
import type { IslandDuelView, IslandRoad, IslandSeenTip } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import {
  drawCastle,
  drawField,
  drawRoad,
  drawSea,
  drawShore,
  drawVillage,
} from '@/looks/islandDuel/islandArt'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'
import {
  BOARD_RATIO,
  PICTURE,
  cornerInPicture,
  inPicture,
  placeOfCommand,
  roadInPicture,
  shareOf,
} from './board'
import { TEAM_NAMES, housesOf } from './islandText'

export type Shown = Pick<IslandDuelView, 'fields' | 'houses' | 'roads' | 'dice'> & {
  /** The fields that match the dice shine only while the harvest is shown. */
  phase?: string
}

function drawIsland(paint: Paint, { fields, houses, roads, dice, phase }: Shown) {
  drawSea(paint, PICTURE.width, PICTURE.height)
  for (const part of ['shallow', 'sand'] as const) {
    for (const field of fields) {
      const { x, y } = inPicture(field)
      drawShore(paint, x, y, part)
    }
  }
  for (const field of fields) {
    const { x, y } = inPicture(field)
    const hot = phase === 'harvest' && [dice?.first, dice?.second].includes(field.number)
    drawField(paint, x, y, field.resource, field.number, hot ? 'hot' : 'cold')
  }
  for (const { road, team } of roads) {
    drawRoad(paint, cornerInPicture(road.from), cornerInPicture(road.to), team)
  }
  // From the back to the front, so that a house covers what stands behind it.
  for (const { corner, team, castle } of [...houses].sort((a, b) => a.corner - b.corner)) {
    const { x, y } = cornerInPicture(corner)
    if (castle) drawCastle(paint, x, y + 9, team)
    else drawVillage(paint, x, y + 8, team)
  }
}

function islandLabel({ houses, roads }: Shown) {
  const text = (['RED', 'BLUE'] as const).map((team) => {
    const { villages, castles } = housesOf({ houses }, team)
    return `${TEAM_NAMES[team]}: Dörfer ${villages}, Burgen ${castles}, Wege ${
      roads.filter((road) => road.team === team).length
    }`
  })
  return `Die Insel. ${text.join('. ')}`
}

/** The whole island. What lies on it is placed by shares of the picture. */
export function IslandBoard({
  island,
  tips = [],
  children,
}: {
  island: Shown
  tips?: IslandSeenTip[]
  children?: ReactNode
}) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)
  const { fields, houses, roads, dice, phase } = island

  useEffect(() => {
    drawPicture(canvas.current, PICTURE, look === 'animated', (context) =>
      drawIsland(
        (x, y, width, height, colour) => {
          context.fillStyle = colour
          context.fillRect(x, y, width, height)
        },
        { fields, houses, roads, dice, phase },
      ),
    )
  }, [look, fields, houses, roads, dice, phase])

  return (
    <div
      className="@container relative w-full border-3 border-(--ink) in-data-[look=animated]:overflow-clip in-data-[look=animated]:rounded-2xl"
      style={{ aspectRatio: BOARD_RATIO }}
    >
      <canvas
        ref={canvas}
        {...PICTURE}
        role="img"
        aria-label={islandLabel(island)}
        className="block h-full w-full pixel-picture"
      />
      {children}
      {tips.map(({ nickname, command }) => (
        <span
          key={nickname}
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[170%] bg-gold px-1 text-xs leading-4 font-semibold whitespace-nowrap text-(--ink) in-data-[look=animated]:rounded-md"
          style={shareOf(placeOfCommand(command))}
        >
          {nickname}
        </span>
      ))}
    </div>
  )
}

/** A place on which something can be built; the finger may miss it a little. */
export function CornerPlace({
  corner,
  label,
  onChoose,
}: {
  corner: number
  label: string
  onChoose: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-corner={corner}
      className="group absolute flex size-[13cqw] -translate-1/2 items-center justify-center focus-visible:outline-none"
      style={shareOf(cornerInPicture(corner))}
      onClick={onChoose}
    >
      <span className="size-[5.5cqw] animate-pulse rounded-full border-[0.8cqw] border-(--ink) bg-gold group-hover:scale-125 group-focus-visible:outline-3 group-focus-visible:outline-ring motion-reduce:animate-none" />
    </button>
  )
}

export function RoadPlace({
  road,
  label,
  onChoose,
}: {
  road: IslandRoad
  label: string
  onChoose: () => void
}) {
  const place = roadInPicture(road)
  return (
    <button
      type="button"
      aria-label={label}
      data-road={`${road.from} ${road.to}`}
      className="group absolute flex h-[10cqw] w-[12cqw] items-center justify-center focus-visible:outline-none"
      style={{
        ...shareOf(place),
        transform: `translate(-50%, -50%) rotate(${place.degrees}deg)`,
      }}
      onClick={onChoose}
    >
      <span className="h-[3.6cqw] w-[9cqw] animate-pulse border-[0.7cqw] border-(--ink) bg-gold group-hover:scale-125 group-focus-visible:outline-3 group-focus-visible:outline-ring motion-reduce:animate-none in-data-[look=animated]:rounded-full" />
    </button>
  )
}
