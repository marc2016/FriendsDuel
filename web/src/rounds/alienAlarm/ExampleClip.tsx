import { useEffect, useRef } from 'react'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { AlienKind } from '@/generated/messages'
import { ALIEN_ART } from '@/looks/alienAlarm/alienArt'
import { GUN, drawGate, drawGun, drawMoon, drawReactor } from '@/looks/alienAlarm/groundArt'
import { ALIEN_ALARM_PALETTE, LASERS, attackerColour } from '@/looks/alienAlarm/palette'
import { drawWalker } from '@/looks/hideAndSeekWorld/walkerArt'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { FIELD, MIDDLE } from './game/field'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

const DEFENDER = { team: 'RED', avatar: randomAvatar(() => 0.3) } as const
const PLACE = { x: 292, y: 204 }
type Shown = [AlienKind, number, number, number]
type SceneProps = { text: string; aliens: Shown[]; gate?: boolean; laser?: boolean }

/** A still picture of the field, without the engine that the game itself needs. */
function Scene({ text, aliens, gate, laser }: SceneProps) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    drawPicture(canvas.current, FIELD, look === 'animated', (context) => {
      const at = (left: number, top: number) =>
        function paint(x: number, y: number, width: number, height: number, colour: string) {
          context.fillStyle = colour
          context.fillRect(x + left, y + top, width, height)
        }
      drawMoon(at(0, 0), FIELD, MIDDLE)
      drawReactor(at(MIDDLE.x, MIDDLE.y + 8))
      at(MIDDLE.x, MIDDLE.y)(-9, -36, 18, 34, ALIEN_ALARM_PALETTE.full)
      if (gate) {
        drawGate(at(FIELD.width - 16, 200), attackerColour(2), 0)
      }
      for (const [kind, colour, x, y] of aliens) {
        ALIEN_ART[kind].draw(at(x, y), attackerColour(colour), 0)
      }
      drawWalker(at(PLACE.x - 16, PLACE.y - 44), DEFENDER, 0)
      drawGun(at(PLACE.x - GUN.grip.x, PLACE.y - 17 - GUN.grip.y), LASERS.RED)
      if (laser) {
        at(PLACE.x + 24, PLACE.y - 17)(0, -2, 80, 4, LASERS.RED)
        at(PLACE.x + 24, PLACE.y - 17)(0, -1, 80, 2, ALIEN_ALARM_PALETTE.white)
      }
    })
  }, [look, aliens, gate, laser])

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[1cqmin]">
      <canvas
        ref={canvas}
        {...FIELD}
        className="min-h-0 w-full flex-1 object-contain pixel-picture"
      />
      <p className="font-display text-round-line text-gold">{text}</p>
    </div>
  )
}

const FAR: Shown[] = [
  ['KRABBLER', 0, 70, 120],
  ['FLITZER', 1, 240, 70],
]
const NEAR: Shown[] = [
  ['KRABBLER', 0, 104, 138],
  ['FLITZER', 1, 250, 96],
  ['GLIBBER', 2, 412, 200],
]

const FRAMES = [
  <Scene key="gate" text="Jeder Angreifer hat eine eigene Seite." aliens={FAR} gate />,
  <Scene key="near" text="Von dort kommen die Aliens." aliens={NEAR} />,
  <Scene key="laser" text="Zielen und den Laser halten!" aliens={NEAR} laser />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
