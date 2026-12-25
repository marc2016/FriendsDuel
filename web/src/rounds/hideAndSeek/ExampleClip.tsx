import { useEffect, useRef } from 'react'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { RoomPlayer } from '@/connection/roomPlayers'
import type { Thing } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { drawPlayerInside } from '@/looks/hideAndSeekWorld/costumeArt'
import { CELL, SHADES, brightness } from './world/darkness'
import { drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import { paintWorld } from './WorldOverview'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

const PART = { x: 560, y: 330, width: 384, height: 216 }
const THINGS: Thing[] = [
  { kind: 'CRATES', x: 640, y: 480 },
  { kind: 'BUSH', x: 800, y: 500 },
  { kind: 'HAY', x: 900, y: 440 },
]
const COSTUME: Thing = { kind: 'BARREL', x: 750, y: 460 }
const SEEKER_FIGURE: RoomPlayer = { team: 'BLUE', avatar: randomAvatar(() => 0.3) }
const SEEKER = { x: 640, y: 450 }

type SceneProps = { text: string; costume?: 'shown' | 'secret'; night?: boolean }

/** A still picture of the world, without the engine that the game itself needs. */
function Scene({ text, costume, night }: SceneProps) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    drawPicture(canvas.current, PART, look === 'animated', (context) => {
      const at = (left: number, top: number) =>
        function paint(x: number, y: number, width: number, height: number, colour: string) {
          context.fillStyle = colour
          context.fillRect(x + left, y + top, width, height)
        }
      context.setTransform(1, 0, 0, 1, -PART.x, -PART.y)
      paintWorld(context, costume ? [...THINGS, COSTUME] : THINGS)
      if (costume === 'shown') {
        drawPlayerInside(at(COSTUME.x, COSTUME.y))
      }
      if (night) {
        drawWalker(at(SEEKER.x - 16, SEEKER.y - 44), SEEKER_FIGURE, 1)
        const torch = { x: SEEKER.x, y: SEEKER.y - 20, angle: 0.05 }
        for (let y = PART.y; y < PART.y + PART.height; y += CELL) {
          for (let x = PART.x; x < PART.x + PART.width; x += CELL) {
            const [red, green, blue, opacity] = SHADES.night[brightness(x, y, [torch])]
            context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${opacity / 255})`
            context.fillRect(x, y, CELL, CELL)
          }
        }
      }
    })
  }, [look, costume, night])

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
  <Scene key="map" text="Merk dir, was wo steht …" />,
  <Scene key="hidden" text="Ben verkleidet sich als Fass." costume="shown" />,
  <Scene key="seek" text="Stand das Fass eben schon da?" costume="secret" night />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
