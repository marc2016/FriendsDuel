import { useEffect, useRef } from 'react'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { RoomPlayer } from '@/connection/roomPlayers'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { FIGURE, drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import { useLook } from '@/looks/lookContext'
import { drawMeadow } from '@/looks/snowballFight/fieldArt'
import { WALL, drawBall, drawHeap, drawIce, drawWall } from '@/looks/snowballFight/snowArt'
import { drawPicture } from '@/looks/softPixels'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { LENGTH, PICTURE, WIDTH, inPicture, radiusOf, type Place } from './game/field'

const RED: RoomPlayer = { team: 'RED', avatar: randomAvatar(() => 0.62) }
const BLUE: RoomPlayer = { team: 'BLUE', avatar: randomAvatar(() => 0.3) }

type SceneProps = {
  text: string
  balls?: (Place & { size: number })[]
  ducks?: boolean
  ice?: boolean
}

/** A still picture of the field, without the engine that the game itself needs. */
function Scene({ text, balls = [], ducks = false, ice = false }: SceneProps) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    drawPicture(canvas.current, PICTURE, look === 'animated', (context) => {
      const at =
        ({ x: left, y: top }: { x: number; y: number }): Paint =>
        (x, y, width, height, colour) => {
          context.fillStyle = colour
          context.fillRect(Math.round(left) + x, Math.round(top) + y, width, height)
        }
      const { x: left, y: top } = inPicture({ x: 0, z: 0, height: 0 })
      const { x: right, y: bottom } = inPicture({ x: LENGTH, z: WIDTH, height: 0 })
      drawMeadow(at({ x: 0, y: 0 }), { left, top, right, bottom })
      for (const x of [9.2, LENGTH - 9.2]) {
        const foot = inPicture({ x, z: 5.5, height: 0 })
        drawWall(at({ x: foot.x - WALL.width / 2, y: foot.y + 12 - WALL.height }), 3)
      }
      for (const [player, x] of [
        [RED, 5],
        [BLUE, 19],
      ] as const) {
        const foot = inPicture({ x, z: 5.5, height: 0 })
        const corner = { x: foot.x - FIGURE.width / 2, y: foot.y - FIGURE.height }
        const lower = ducks && player === RED ? 12 : 0
        drawWalker(at({ ...corner, y: corner.y + lower }), player, 0)
        if (lower) drawHeap(at({ x: foot.x - 17, y: foot.y }))
        if (ice && player === BLUE) drawIce(at({ x: corner.x - 2, y: corner.y - 1 }))
      }
      balls.forEach(({ size, ...place }) => drawBall(at(inPicture(place)), radiusOf(size)))
    })
  }, [look, balls, ducks, ice])

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[1cqmin]">
      <canvas
        ref={canvas}
        {...PICTURE}
        className="min-h-0 w-full flex-1 object-contain pixel-picture"
      />
      <p className="font-display text-round-line text-gold">{text}</p>
    </div>
  )
}

const THROWN = [
  { x: 8, z: 5.5, height: 3.6, size: 2 },
  { x: 14, z: 5.5, height: 4.4, size: 4 },
]
const GROWING = [{ x: 6.3, z: 6.4, height: 0.3, size: 5 }]

const FRAMES = [
  <Scene key="throw" text="Zurückziehen, loslassen, werfen." balls={THROWN} />,
  <Scene key="form" text="Ducken und neue Bälle formen." balls={GROWING} ducks />,
  <Scene key="hit" text="Treffer! Kurz eingefroren." ice />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
