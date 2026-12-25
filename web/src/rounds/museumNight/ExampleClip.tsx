import { useEffect, useRef } from 'react'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { RoomPlayer } from '@/connection/roomPlayers'
import { drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import {
  FRAME_ABOVE_THE_FLOOR,
  drawBuilding,
  drawCamera,
  drawFrame,
  drawMask,
} from '@/looks/museumNight/museumArt'
import { SNEAKING, type Shade } from '@/looks/museumNight/palette'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { CELL, LIGHT_PICTURE, cameraLight, paintLight, torchLight } from './game/light'
import { MUSEUM } from './game/museum'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

const PART = { x: 240, y: 6, width: 240, height: 150 }
const SNEAKER: RoomPlayer = { team: 'RED', avatar: randomAvatar(() => 0.62) }
const GUARD: RoomPlayer = { team: 'BLUE', avatar: randomAvatar(() => 0.3) }
const PICTURE = { x: 395, y: 34 }

type SceneProps = {
  text: string
  sneaker: { x: number; y: number }
  gone?: boolean
  angle: number
  guard?: { x: number; y: number }
}

/** A still picture of the museum, without the engine that the game itself needs. */
function Scene({ text, sneaker, gone, angle, guard }: SceneProps) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawn = JSON.stringify({ sneaker, gone, angle, guard })

  useEffect(() => {
    drawPicture(canvas.current, PART, look === 'animated', (context) => {
      const now = JSON.parse(drawn) as Omit<SceneProps, 'text'>
      const at = (left: number, top: number) =>
        function paint(x: number, y: number, width: number, height: number, colour: string) {
          context.fillStyle = colour
          context.fillRect(x + left, y + top, width, height)
        }
      context.setTransform(1, 0, 0, 1, -PART.x, -PART.y)
      drawBuilding(at(0, 0), MUSEUM)
      for (const { x, y, picture } of MUSEUM.places) {
        const taken = now.gone && x === PICTURE.x && y === PICTURE.y
        drawFrame(at(x - 14, y - FRAME_ABOVE_THE_FLOOR - 20), taken ? null : picture)
      }
      const data = new Uint8ClampedArray(LIGHT_PICTURE.width * LIGHT_PICTURE.height * 4)
      const mount = MUSEUM.cameras[0]
      paintLight(
        data,
        [
          cameraLight(mount, now.angle),
          ...(now.guard ? [torchLight(now.guard, Math.PI + 0.1, 2)] : []),
        ],
        SNEAKING,
      )
      for (let cell = 0; cell < data.length / 4; cell += 1) {
        const [red, green, blue, opacity] = [
          ...data.slice(cell * 4, cell * 4 + 4),
        ] as unknown as Shade
        const x = (cell % LIGHT_PICTURE.width) * CELL
        const y = Math.floor(cell / LIGHT_PICTURE.width) * CELL
        if (x >= PART.x - CELL && x < PART.x + PART.width && y < PART.y + PART.height) {
          context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${opacity / 255})`
          context.fillRect(x, y, CELL, CELL)
        }
      }
      drawCamera(at(mount.x - 7, mount.y - 6), false)
      if (now.guard) {
        drawWalker(at(now.guard.x - 16, now.guard.y - 44), GUARD, 1)
      }
      drawWalker(at(now.sneaker.x - 16, now.sneaker.y - 44), SNEAKER, 1)
      drawMask(at(now.sneaker.x - 16, now.sneaker.y - 44))
    })
  }, [look, drawn])

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[1cqmin]">
      <canvas
        ref={canvas}
        width={PART.width}
        height={PART.height}
        className="min-h-0 w-full flex-1 object-contain pixel-picture"
      />
      <p className="font-display text-round-line text-gold">{text}</p>
    </div>
  )
}

const FRAMES = [
  <Scene
    key="sneak"
    text="Anna wartet, bis die Kamera wegschaut …"
    sneaker={{ x: 440, y: 120 }}
    angle={0.6}
  />,
  <Scene key="hang" text="… und hängt ein Bild ab." sneaker={{ x: 395, y: 62 }} angle={1.2} gone />,
  <Scene
    key="caught"
    text="Alarm! Schnell weg, bevor der Wächter kommt."
    sneaker={{ x: 350, y: 110 }}
    angle={0.6}
    guard={{ x: 455, y: 100 }}
    gone
  />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
