import { useEffect, useRef } from 'react'
import type { Extra } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { BOX, CAR, drawBox, drawCar, drawExtra, extraSize } from '@/looks/pixelRace/carArt'
import { carColour } from '@/looks/pixelRace/palette'
import { drawTrack } from '@/looks/pixelRace/trackArt'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { FIELD } from './race/car'
import { roadOf } from './race/road'
import { useLook } from '@/looks/lookContext'
import { drawPicture } from '@/looks/softPixels'

type Shown = [number: number, progress: number, beside: number]
type SceneProps = { text: string; cars: Shown[]; trap?: [Extra, number]; boxes?: boolean }

const TRACK = 'WALDSEE'

function painter(context: CanvasRenderingContext2D, left = 0, top = 0): Paint {
  return (x, y, width, height, colour) => {
    context.fillStyle = colour
    context.fillRect(x + left, y + top, width, height)
  }
}

/** A still picture of the race, without the engine that the game itself needs. */
function Scene({ text, cars, trap, boxes }: SceneProps) {
  const look = useLook()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const soft = look === 'animated'
    const road = roadOf(TRACK)
    const context = drawPicture(canvas.current, FIELD, soft, (ground) => {
      drawTrack(
        painter(ground),
        TRACK,
        FIELD,
        (x, y) => {
          const { progress, distance } = road.nearestOfAll(x, y)
          return { along: progress, distance }
        },
        road.lap,
      )
      if (boxes) {
        for (const { x, y } of road.boxSpots()) {
          drawBox(painter(ground, x - BOX.width / 2, y - BOX.height / 2))
        }
      }
      if (trap) {
        const [kind, progress] = trap
        const { x, y } = road.at(progress)
        const { width, height } = extraSize(kind)
        drawExtra(painter(ground, x - width / 2, y - height / 2), kind)
      }
    })
    if (!context) {
      return
    }
    for (const [number, progress, beside] of cars) {
      const car = document.createElement('canvas')
      drawPicture(car, CAR, soft, (alone) => drawCar(painter(alone), carColour(number)))
      const { x, y } = road.beside(progress, beside)
      context.save()
      context.translate(x, y)
      context.rotate(road.headingAt(progress))
      context.drawImage(car, -CAR.width / 2, -CAR.height / 2, CAR.width, CAR.height)
      context.restore()
    }
  }, [look, cars, trap, boxes])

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

const START: Shown[] = [
  [0, -3, -15],
  [1, -3, 0],
  [2, -3, 15],
  [3, -6, -15],
]
const LATER: Shown[] = [
  [2, 38, 6],
  [0, 33, -8],
  [1, 29, 8],
  [3, 24, -4],
]
const LAST: Shown[] = [
  [2, 62, 4],
  [3, 57, -12],
  [0, 50, 10],
  [1, 46, -6],
]

const FRAMES = [
  <Scene key="start" text="Alle fahren gleichzeitig los." cars={START} />,
  <Scene key="boxes" text="In den Kisten stecken Extras." cars={LATER} boxes />,
  <Scene key="trap" text="Vorsicht, Banane!" cars={LAST} trap={['BANANE', 59]} boxes />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
