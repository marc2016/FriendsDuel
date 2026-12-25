import type { ComponentProps } from 'react'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import type { Point } from './arena/moves'
import { SnakeStill } from './SnakeStill'

const AREA = { width: 420, height: 200 }

/** A wave from left to right, the head first. */
function wave(x: number, y: number, length: number): Point[] {
  return Array.from({ length: length * 3 }, (_, place) => ({
    x: x - place * 5,
    y: y + Math.sin((x - place * 5) / 28) * 16,
  }))
}

type SceneProps = Pick<ComponentProps<typeof SnakeStill>, 'snakes' | 'coins'> & { text: string }

function Scene({ text, snakes, coins }: SceneProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[1cqmin]">
      <SnakeStill {...AREA} snakes={snakes} coins={coins} className="min-h-0 w-full flex-1" />
      <p className="font-display text-round-line text-gold">{text}</p>
    </div>
  )
}

const LONG = { colour: 'lime', line: wave(330, 50, 14) }

const FRAMES = [
  <Scene
    key="start"
    text="Alle steuern ihre Schlange gleichzeitig."
    snakes={[{ colour: 'pink', line: wave(130, 130, 4), own: true }, LONG]}
    coins={[
      { x: 180, y: 140 },
      { x: 230, y: 120 },
      { x: 290, y: 150 },
    ]}
  />,
  <Scene
    key="longer"
    text="Münzen machen länger."
    snakes={[{ colour: 'pink', line: wave(250, 130, 8), own: true }, LONG]}
    coins={[{ x: 290, y: 150 }]}
  />,
  <Scene
    key="crash"
    text="Stoß nicht an die anderen!"
    snakes={[
      { colour: 'pink', line: wave(300, 130, 9), own: true },
      {
        colour: 'lime',
        line: Array.from({ length: 24 }, (_, place) => ({ x: 330, y: 170 - place * 6 })),
      },
    ]}
    coins={[{ x: 60, y: 40 }]}
  />,
]

export function ExampleClip() {
  return <ExampleClipLoop frames={FRAMES} />
}
