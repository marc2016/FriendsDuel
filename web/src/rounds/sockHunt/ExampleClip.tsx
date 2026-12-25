import { useEffect, useRef } from 'react'
import { attackerColour } from '@/looks/alienAlarm/palette'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import {
  SOCK,
  drawCat,
  drawCrosshair,
  drawSock,
  type SockLook,
  type SockPose,
} from '@/looks/sockHunt/sockArt'
import { drawBasket, drawYard } from '@/looks/sockHunt/yardArt'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { CAT, YARD } from './game/yard'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

type Shown = { look: SockLook; pose: SockPose; x: number; y: number; scale: number }
type SceneProps = { text: string; socks: Shown[]; aim: { x: number; y: number }; awake?: boolean }

/** A still picture of the yard, without the engine that the game itself needs. */
function Scene({ text, socks, aim, awake = false }: SceneProps) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    drawPicture(canvas.current, YARD, look === 'animated', (context) => {
      const at =
        (left: number, top: number, scale = 1): Paint =>
        (x, y, width, height, colour) => {
          context.fillStyle = colour
          context.fillRect(left + x * scale, top + y * scale, width * scale, height * scale)
        }
      drawYard(at(0, 0))
      drawCat(at(CAT.x, CAT.y), awake)
      drawBasket(at(CAT.x, CAT.y + 6))
      for (const { look, pose, x, y, scale } of socks) {
        drawSock(at(x - (SOCK.width / 2) * scale, y - (SOCK.height / 2) * scale, scale), look, pose)
      }
      drawCrosshair(at(aim.x, aim.y), attackerColour(4))
    })
  }, [look, socks, aim, awake])

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[1cqmin]">
      <canvas
        ref={canvas}
        {...YARD}
        className="min-h-0 w-full flex-1 object-contain pixel-picture"
      />
      <p className="font-display text-round-line text-gold">{text}</p>
    </div>
  )
}

const RED: SockLook = { colour: 'RED', dotted: false }
const BLUE: SockLook = { colour: 'BLUE', dotted: true }

const FLYING: Shown[] = [
  { look: RED, pose: 'up', x: 150, y: 230, scale: 3 },
  { look: BLUE, pose: 'down', x: 250, y: 150, scale: 2 },
  { look: BLUE, pose: 'up', x: 330, y: 70, scale: 1.5 },
]
const FIRST: Shown[] = [
  { look: RED, pose: 'down', x: 210, y: 236, scale: 3 },
  { look: BLUE, pose: 'caught', x: 290, y: 150, scale: 2 },
  { look: BLUE, pose: 'down', x: 360, y: 74, scale: 1.5 },
]
const PAIR: Shown[] = [
  { look: RED, pose: 'up', x: 270, y: 230, scale: 3 },
  { look: BLUE, pose: 'caught', x: 390, y: 68, scale: 1.5 },
]

const FRAMES = [
  <Scene key="aim" text="Ziel auf eine Socke." socks={FLYING} aim={{ x: 210, y: 180 }} />,
  <Scene key="throw" text="Klammer dran: Punkte!" socks={FIRST} aim={{ x: 296, y: 156 }} />,
  <Scene key="pair" text="Zwei gleiche: ein Paar!" socks={PAIR} aim={{ x: 396, y: 72 }} />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
