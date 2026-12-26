import { describe, expect, it } from 'vitest'
import type { DrawnLayer } from '@/avatar/pixel/pixelFigure'
import {
  CAMERA_MOVE_SECONDS,
  SHOTS,
  VIEW,
  WORLD,
  cameraAt,
  paintStudio,
  seatsOf,
  type Canvas,
} from './studioRoom'

function recordingCanvas() {
  const rects: { x: number; y: number; width: number; height: number; colour: string }[] = []
  const canvas: Canvas & { rects: typeof rects } = {
    rects,
    fillStyle: '',
    fillRect(x, y, width, height) {
      rects.push({ x, y, width, height, colour: String(this.fillStyle) })
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    fill() {},
  }
  return canvas
}

const figure: DrawnLayer[] = [
  { runs: [{ x: 0, y: 0, width: 32, height: 44, fill: 'var(--team-red)' }] } as DrawnLayer,
]

describe('cameraAt', () => {
  it('starts where the move starts', () => {
    expect(cameraAt(SHOTS.talk, SHOTS.game, 10, 10)).toEqual(SHOTS.talk)
  })

  it('stands still at the goal once the move is over', () => {
    expect(cameraAt(SHOTS.talk, SHOTS.game, 10, 10 + CAMERA_MOVE_SECONDS)).toEqual(SHOTS.game)
    expect(cameraAt(SHOTS.talk, SHOTS.game, 10, 99)).toEqual(SHOTS.game)
  })

  it('is half way in the middle of the move', () => {
    const middle = cameraAt(SHOTS.talk, SHOTS.game, 0, CAMERA_MOVE_SECONDS / 2)
    expect(middle.x).toBe(Math.round((SHOTS.talk.x + SHOTS.game.x) / 2))
  })
})

describe('seatsOf', () => {
  it('seats nobody on an empty sofa', () => {
    expect(seatsOf(0, 40, 96)).toEqual([])
  })

  it('seats one figure in the middle', () => {
    expect(seatsOf(1, 40, 96)).toEqual([88])
  })

  it('keeps eight figures on the sofa, from left to right', () => {
    const seats = seatsOf(8, 40, 96)
    expect(seats).toHaveLength(8)
    expect(seats[0]).toBeGreaterThanOrEqual(40 + 8)
    expect(seats[7]).toBeLessThanOrEqual(40 + 96 - 8)
    seats.slice(1).forEach((x, place) => expect(x).toBeGreaterThan(seats[place]))
  })
})

describe('paintStudio', () => {
  it('fills the whole view', () => {
    const canvas = recordingCanvas()
    paintStudio(canvas, {
      camera: SHOTS.talk,
      time: 0,
      seated: { red: [], blue: [] },
      applause: false,
      colourOf: (fill) => fill,
    })
    const width = VIEW.width * VIEW.scale
    const covering = canvas.rects.some(
      (r) => r.x <= 0 && r.y <= 0 && r.x + r.width >= width && r.height > 0,
    )
    expect(covering).toBe(true)
    expect(WORLD.width).toBeGreaterThan(VIEW.width)
  })

  it('draws the seated figures in their colours', () => {
    const canvas = recordingCanvas()
    paintStudio(canvas, {
      camera: SHOTS.talk,
      time: 0,
      seated: { red: [figure, figure], blue: [figure] },
      applause: false,
      colourOf: (fill) => (fill === 'var(--team-red)' ? '#ff3b4f' : fill),
    })
    const figures = canvas.rects.filter((r) => r.colour === '#ff3b4f' && r.width === 32)
    expect(figures).toHaveLength(3)
  })

  it('lets the audience clap during applause', () => {
    const still = recordingCanvas()
    const clapping = recordingCanvas()
    const scene = {
      camera: SHOTS.talk,
      time: 0.4,
      seated: { red: [], blue: [] },
      colourOf: (fill: string) => fill,
    }
    paintStudio(still, { ...scene, applause: false })
    paintStudio(clapping, { ...scene, applause: true })
    expect(clapping.rects).not.toEqual(still.rects)
  })

  it('lets the audience throw up its hands and the light towers sink during an "Oooh"', () => {
    const paintedWith = (ooh: boolean) => {
      const canvas = recordingCanvas()
      paintStudio(canvas, {
        camera: SHOTS.game,
        time: 0.4,
        seated: { red: [], blue: [] },
        applause: false,
        ooh,
        colourOf: (fill) => fill,
      })
      return canvas.rects
    }
    const litSegments = (rects: ReturnType<typeof paintedWith>) =>
      rects.filter(({ colour, width }) => colour === '#8accff' && width === 12).length

    expect(paintedWith(true).length).toBeGreaterThan(paintedWith(false).length)
    expect(litSegments(paintedWith(true))).toBeLessThan(litSegments(paintedWith(false)))
  })
})
