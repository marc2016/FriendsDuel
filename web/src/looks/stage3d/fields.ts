import { useContext } from 'react'
import { canvasBox, onStage3d, sendToStage3d, useStage3d } from '@/looks/stage3d/engine'
import { partOf } from '@/looks/stage3d/layout'
import { LARGE, Stage3dChosenContext } from '@/looks/stage3d/stage3dContext'
import type { Place } from '@/looks/stage3d/stageState'
import { useMediaQuery } from '@/lib/useWideScreen'

/**
 * The playing fields in the 3D show. The Watch classes of the games know for every picture on the
 * screen where everything is; Godot gets just that and draws it (stage3d/games/field/). So the
 * steps that a device works out ahead of the server are written only once.
 */

/** The middle of what a window shows and how much of the field from top to bottom. */
export type Seen = [x: number, y: number, height: number]

export type FieldWindow = {
  /** Which part of the element the window takes, all of it by default. */
  box?: { x: number; y: number; width: number; height: number }
  seen: Seen
}

export type FieldPicture = { windows: FieldWindow[] } & Record<string, unknown>

type Size = { width: number; height: number }

type Field = {
  element: Element
  game: string
  /** Where several elements show the same field, such as a map in the corner. */
  part?: string
  /** For what need not move evenly, such as the dots on a map; otherwise with every picture. */
  everyMillis?: number
  /** What seldom changes, such as the walls. Godot gets it once, and again when it is another. */
  scenery: () => object
  /** What is seen now, in an element of this size in CSS pixels. */
  picture: (size: Size, millis: number) => FieldPicture
}

/** Whether Godot draws the field of this game on this screen, so that Phaser is not needed. */
export function useFieldIn3d(game: string) {
  const chosen = useContext(Stage3dChosenContext)
  const wide = useMediaQuery(LARGE)
  const { status, scenes, games } = useStage3d()
  return chosen && wide && status === 'ready' && scenes.includes('studio') && games.includes(game)
}

/** Sends the field for every picture on the screen until it is stopped. */
export function startField3d({
  element,
  game,
  part = 'main',
  everyMillis = 0,
  scenery,
  picture,
}: Field) {
  let known: object | undefined
  let last = performance.now()
  let next = 0
  // Godot asks when its board is there, which may be after the first picture.
  const stopAnswering = onStage3d('fieldWanted', () => {
    known = undefined
  })
  const show = () => {
    next = requestAnimationFrame(show)
    const now = performance.now()
    const millis = now - last
    if (millis < everyMillis) return
    last = now
    const canvas = canvasBox()
    const box = element.getBoundingClientRect()
    const size = { width: box.width, height: box.height }
    // The game goes on also while nobody sees it, because the own steps are worked out here.
    const { windows, ...rest } = picture(size, millis)
    if (!canvas || !canvas.width || !box.width || !box.height) return
    const standing = scenery()
    sendToStage3d({
      type: 'field',
      game,
      part,
      ...(known !== standing && { scenery: standing }),
      picture: { ...rest, windows: windows.map((window) => placed(window, box, canvas)) },
    })
    known = standing
  }
  next = requestAnimationFrame(show)
  return () => {
    cancelAnimationFrame(next)
    stopAnswering()
    sendToStage3d({ type: 'field', game, part, picture: null })
  }
}

const WHOLE = { x: 0, y: 0, width: 1, height: 1 }

function placed({ box = WHOLE, seen }: FieldWindow, element: DOMRect, canvas: DOMRect) {
  const place: Place = partOf(
    new DOMRect(
      element.left + box.x * element.width,
      element.top + box.y * element.height,
      box.width * element.width,
      box.height * element.height,
    ),
    canvas,
  )
  return { place, seen: seen.map(tenth) }
}

/** Finer than a tenth of a pixel nobody sees, and the messages stay short. */
export function tenth(value: number) {
  return Math.round(value * 10) / 10
}

/** A field of which always all is seen, in the middle of the element. */
export function wholeField(
  { width, height }: Size,
  field: Size,
  middle?: { x: number; y: number },
): Seen {
  const scale = Math.min(width / field.width, height / field.height) || 1
  return [middle?.x ?? field.width / 2, middle?.y ?? field.height / 2, height / scale]
}

/** How far to look, so that nothing outside of the field is seen as long as there is enough of it. */
export function insideOf(wanted: number, seen: number, from: number, all: number) {
  return seen >= all
    ? from + all / 2
    : Math.min(from + all - seen / 2, Math.max(from + seen / 2, wanted))
}

const RAYS = 24

/** The places that the rays of a light reach, as x, y, x, y, for a light of FieldLight in Godot. */
export function rimOf(
  { x, y, angle, halfAngle }: { x: number; y: number; angle: number; halfAngle: number },
  farAt: (angle: number) => number,
  more: number[] = [],
) {
  const angles = Array.from(
    { length: RAYS + 1 },
    (_, ray) => angle + (ray / RAYS) * 2 * halfAngle - halfAngle,
  )
  return [...angles, ...more]
    .sort((one, other) => one - other)
    .flatMap((ray) => {
      const far = farAt(ray)
      return [tenth(x + Math.cos(ray) * far), tenth(y + Math.sin(ray) * far)]
    })
}

const TURN = 2 * Math.PI

/** Turns towards an angle the short way round, a part of the way. */
export function turnedTowards(from: number, to: number, part: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * Math.min(1, part)
}

export function inTurns(angle: number) {
  return Math.round((((angle % TURN) + TURN) % TURN) * 1000) / 1000
}
