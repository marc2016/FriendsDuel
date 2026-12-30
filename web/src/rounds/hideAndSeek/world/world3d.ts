import type { Thing, WorldEdge, WorldPlace } from '@/generated/messages'
import type { RoomPlayer } from '@/connection/roomPlayers'
import { HIDE_AND_SEEK_PALETTE as P } from '@/looks/hideAndSeekWorld/palette'
import {
  insideOf,
  inTurns,
  rimOf,
  startField3d,
  tenth,
  turnedTowards,
  wholeField,
  type Seen,
} from '@/looks/stage3d/fields'
import type { Point } from '@/rounds/moving/worldMap'
import { windowZoom } from '@/rounds/moving/zoom'
import { GLOW, HALF_ANGLE, REACH } from './darkness'
import type { Watch } from './Watch'
import type { Arrow, WorldPicture, WorldWindow } from './WorldGame'
import { WORLD, openPart } from './worldMap'

// The same view and times as in WorldGame.ts.
const seenWidth = (width: number) => (width < 460 ? 240 : width < 900 ? 340 : 480)
const TORCH_HEIGHT = 20
const FIGURE_HEIGHT = 44
const GIGGLE_MILLIS = 1600
const ARROW_MILLIS = 2000
const CAMERA_MILLIS = 350
const TURN_MILLIS = 90

/** How bright the dark is: for the seekers and the TV, and for the hiders. */
const NIGHT = 0.16
const DUSK = 0.5

const DOT = 24
const MAP_MILLIS = 100

let scenery: object = {}
let sceneryFor = ''

function sceneryOf(edge: WorldEdge) {
  const key = JSON.stringify(edge)
  if (key !== sceneryFor) {
    sceneryFor = key
    scenery = {
      width: WORLD.width,
      height: WORLD.height,
      open: openPart(edge),
      props: WORLD.props,
    }
  }
  return scenery
}

type Laugh = { places: WorldPlace[]; at: number; arrows: Arrow[] }

/** Shows the world in the 3D show, with the same functions as `startWorld` of WorldGame.ts. */
export function startWorld(
  parent: HTMLElement,
  watch: Watch,
  _players: () => ReadonlyMap<string, RoomPlayer>,
  direction: () => Point,
  firstWindows: WorldWindow[],
): WorldPicture {
  let windows = firstWindows
  let middles: (Point | undefined)[] = []
  let sights: Seen[] = []
  let ratios: number[] = []
  let laughs: Laugh[] = []
  let picturesPerSecond = 60
  const angles = new Map<string, number>()

  const stop = startField3d({
    element: parent,
    game: 'hideAndSeek',
    scenery: () => sceneryOf(watch.edge()),
    picture: (size, millis) => {
      const now = performance.now()
      picturesPerSecond += (1000 / Math.max(1, millis) - picturesPerSecond) * 0.05
      const way = direction()
      watch.advance(millis, way)
      const figures = watch.figures(way)
      const open = openPart(watch.edge())
      sights = windows.map(({ follow, width, height }, index) => {
        const box = { width: width * size.width, height: height * size.height }
        const zoom = windowZoom(box, 1, seenWidth, open.width)
        const wide = box.width / zoom
        const high = box.height / zoom
        ratios[index] = wide / high
        const goal =
          typeof follow === 'string'
            ? (figures.find(({ nickname }) => nickname === follow) ?? middles[index])
            : follow
        const { x, y } = goal ?? WORLD.start
        // To a fixed place the camera travels, with a figure it goes along.
        const before = typeof follow === 'string' ? undefined : middles[index]
        const part = before ? Math.min(1, millis / CAMERA_MILLIS) : 1
        const from = before ?? { x, y }
        middles[index] = { x: from.x + (x - from.x) * part, y: from.y + (y - from.y) * part }
        return [
          insideOf(middles[index].x, wide, open.x, open.width),
          insideOf(middles[index].y - FIGURE_HEIGHT / 2, high, open.y, open.height),
          high,
        ]
      })
      figures.forEach(({ nickname, lookX, lookY }) => {
        const wanted = Math.atan2(lookY, lookX)
        const known = angles.get(nickname) ?? wanted
        angles.set(nickname, turnedTowards(known, wanted, millis / TURN_MILLIS))
      })
      laughs = laughs.filter(({ at }) => now - at < ARROW_MILLIS)
      return {
        windows: windows.map(({ x, y, width, height }, index) => ({
          box: { x, y, width, height },
          seen: sights[index],
        })),
        pixel: sights[0] ? sights[0][2] / ((windows[0].height || 1) * size.height) : 1,
        night: watch.isDark() ? (watch.isInsider() ? DUSK : NIGHT) : 1,
        lights: watch.isDark()
          ? figures.flatMap(({ nickname, x, y, seeks, dark }) => {
              const light = {
                x: tenth(x),
                y: tenth(y - TORCH_HEIGHT),
                angle: angles.get(nickname)!,
                halfAngle: HALF_ANGLE + 0.05,
              }
              return seeks && !dark
                ? [
                    {
                      kind: 'torch',
                      x: light.x,
                      y: light.y,
                      glow: GLOW + 6,
                      rim: rimOf(light, () => REACH + 8),
                    },
                  ]
                : []
            })
          : [],
        figures: figures.map(({ nickname, x, y, costume, ducked, found, seeks, dark }) => ({
          name: nickname,
          x: tenth(x),
          y: tenth(y),
          angle: inTurns(angles.get(nickname)!),
          costume: costume ?? null,
          ducked,
          found,
          torch: seeks && !dark && watch.isDark(),
        })),
        things: watch.things().map(({ kind, x, y }) => ({ kind, x, y })),
        rustles: watch.rustles().map(({ x, y }) => ({ x: tenth(x), y: tenth(y) })),
        giggles: laughs
          .filter(({ at }) => now - at < GIGGLE_MILLIS)
          .flatMap(({ places }) => places.map(({ x, y }) => ({ x, y }))),
        arrows: laughs.flatMap(({ arrows }) =>
          arrows.flatMap(({ key, x, y, angle }) => {
            const index = Number(key.split(' ')[0])
            const window = windows[index]
            const seen = sights[index]
            if (!window || !seen) return []
            const high = seen[2]
            return [
              {
                x: tenth(seen[0] + ((x - window.x) / window.width - 0.5) * high * ratios[index]),
                y: tenth(seen[1] + ((y - window.y) / window.height - 0.5) * high),
                angle: inTurns(angle),
              },
            ]
          }),
        ),
      }
    },
  })

  /** Points at the edge of every window to those who giggle outside of it. */
  const arrowsTo = (places: WorldPlace[]): Arrow[] =>
    windows.flatMap((window, index) => {
      const seen = sights[index]
      if (!seen) return []
      const [middleX, middleY, high] = seen
      return places.flatMap((place, number) => {
        const byX = (place.x - middleX) / ((high * ratios[index]) / 2)
        const byY = (place.y - middleY) / (high / 2)
        const far = Math.max(Math.abs(byX), Math.abs(byY))
        // A little inside the edge of the window.
        const at = (part: number) => 0.5 + (part / far) * 0.44
        return far <= 1
          ? []
          : [
              {
                key: `${index} ${number}`,
                x: window.x + at(byX) * window.width,
                y: window.y + at(byY) * window.height,
                angle: Math.atan2(place.y - middleY, place.x - middleX),
              },
            ]
      })
    })

  return {
    show: (next) => {
      windows = next
      middles = middles.slice(0, next.length)
      ratios = ratios.slice(0, next.length)
    },
    giggle: (places) => {
      const arrows = arrowsTo(places)
      laughs.push({ places, at: performance.now(), arrows })
      return arrows
    },
    measured: () => ({
      picturesPerSecond: Math.round(picturesPerSecond),
      corrected: watch.corrected(),
    }),
    stop,
  }
}

/** Shows the whole open part of the world at once in the 3D show, with dots for the figures. */
export function startWorldMap(
  element: HTMLElement,
  things: Thing[],
  edge: WorldEdge,
  watch: Watch | undefined,
  me: string | null,
) {
  const open = openPart(edge)
  const middle = { x: open.x + open.width / 2, y: open.y + open.height / 2 }
  return startField3d({
    element,
    game: 'hideAndSeek',
    part: 'map',
    everyMillis: MAP_MILLIS,
    scenery: () => sceneryOf(edge),
    picture: (size) => ({
      windows: [{ seen: wholeField(size, open, middle) }],
      things: things.map(({ kind, x, y }) => ({ kind, x, y })),
      dots: (watch?.figures() ?? []).map(({ nickname, x, y, seeks }) => ({
        x: Math.round(x),
        y: Math.round(y),
        size: nickname === me ? DOT * 1.4 : DOT,
        edge: P.textEdge,
        colour: nickname === me ? P.giggle : seeks ? P.seekerDot : P.hiderDot,
      })),
    }),
  })
}
