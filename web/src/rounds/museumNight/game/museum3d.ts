import type { RoomPlayer } from '@/connection/roomPlayers'
import { MUSEUM_PALETTE as P } from '@/looks/museumNight/palette'
import {
  insideOf,
  inTurns,
  rimOf,
  startField3d,
  tenth,
  turnedTowards,
  wholeField,
} from '@/looks/stage3d/fields'
import type { Block, Point } from '@/rounds/moving/worldMap'
import { windowZoom } from '@/rounds/moving/zoom'
import type { Light } from './light'
import { MUSEUM, OPAQUE, middleOf, roomOf } from './museum'
import type { MuseumPicture, Shown } from './MuseumGame'
import type { MuseumWatch } from './MuseumWatch'

// The same view and times as in MuseumGame.ts.
const seenWidth = (width: number) => (width < 460 ? 240 : width < 900 ? 340 : 460)
const FIGURE_HEIGHT = 44
const TURN_MILLIS = 90
const ALARM_MILLIS = 5000
const DOT = 30
const MAP_MILLIS = 100

/** How bright the dark is for the watching team and the TV, and for the sneakers. */
const WATCHED = 0.3
const SNEAKED = 0.56

const SIZE = { width: MUSEUM.width, height: MUSEUM.height }

/** How far a ray goes until a wall or a high exhibit stops it. */
export function farOf({ x, y, reach }: Light, angle: number, blocks: Block[] = OPAQUE) {
  const byX = Math.cos(angle)
  const byY = Math.sin(angle)
  const through = (from: number, way: number, least: number, most: number) => {
    if (Math.abs(way) < 1e-9) {
      return from > least && from < most ? [-Infinity, Infinity] : [Infinity, -Infinity]
    }
    const ways = [(least - from) / way, (most - from) / way]
    return [Math.min(...ways), Math.max(...ways)]
  }
  return blocks.reduce((far, block) => {
    const [inX, outX] = through(x, byX, block.x, block.x + block.width)
    const [inY, outY] = through(y, byY, block.y, block.y + block.height)
    const enters = Math.max(inX, inY, 0)
    return enters < Math.min(outX, outY) ? Math.min(far, enters) : far
  }, reach)
}

/** The rays that go just past the corners, so that the shadows have sharp edges. */
function pastCorners({ x, y, angle, halfAngle, reach }: Light) {
  return OPAQUE.flatMap(({ x: left, y: top, width, height }) =>
    [
      [left, top],
      [left + width, top],
      [left, top + height],
      [left + width, top + height],
    ].flatMap(([cornerX, cornerY]) => {
      if (Math.hypot(cornerX - x, cornerY - y) > reach) return []
      const to = Math.atan2(cornerY - y, cornerX - x) - angle
      const off = Math.atan2(Math.sin(to), Math.cos(to))
      return Math.abs(off) < halfAngle ? [angle + off - 0.002, angle + off + 0.002] : []
    }),
  )
}

function shining(light: Light) {
  return {
    kind: light.kind,
    x: tenth(light.x),
    y: tenth(light.y),
    glow: light.glow,
    rim: rimOf(light, (angle) => farOf(light, angle), pastCorners(light)),
  }
}

/** Shows the museum in the 3D show, with the same functions as `startMuseum` of MuseumGame.ts. */
export function startMuseum(
  parent: HTMLElement,
  watch: MuseumWatch,
  _players: () => ReadonlyMap<string, RoomPlayer>,
  direction: () => Point,
  first: Shown,
): MuseumPicture {
  let shown = first
  let alarm: (Point & { until: number }) | undefined
  let picturesPerSecond = 60
  const angles = new Map<string | number, number>()
  const turn = (key: string | number, wanted: number, millis: number) => {
    const angle = turnedTowards(angles.get(key) ?? wanted, wanted, millis / TURN_MILLIS)
    angles.set(key, angle)
    return angle
  }

  const stop = startField3d({
    element: parent,
    game: 'museumNight',
    scenery: () => MUSEUM,
    picture: (size, millis) => {
      const now = performance.now()
      picturesPerSecond += (1000 / Math.max(1, millis) - picturesPerSecond) * 0.05
      const way = direction()
      watch.advance(millis, way)
      const figures = watch.figures(way)
      const cameras = watch.cameras()
      const own = watch.mine()
      const ownCamera = watch.ownCamera()
      const night = watch.isNight()
      const power = watch.hasPower()
      const places = watch.places()

      let middle = middleOf({ x: 0, y: 0, ...SIZE })
      if (shown === 'camera' && ownCamera) {
        middle = middleOf(roomOf(ownCamera))
      } else if (shown === 'figure' && own) {
        const { x, y } = figures.find(({ nickname }) => nickname === own.nickname) ?? own
        middle = { x, y: y - FIGURE_HEIGHT / 2 }
      }
      const zoom =
        shown === 'whole'
          ? Math.min(size.width / SIZE.width, size.height / SIZE.height)
          : windowZoom(size, 1, seenWidth, SIZE.width)
      const turnedCameras = cameras.map((camera) => ({
        ...camera,
        turned: turn(camera.number, (camera.angle * Math.PI) / 180, millis),
      }))
      const turnedFigures = figures.map((figure) => ({
        ...figure,
        turned: turn(figure.nickname, Math.atan2(figure.lookY, figure.lookX), millis),
      }))
      const lights = [
        ...(power
          ? turnedCameras.map(({ turned, ...camera }) =>
              watch.lightOf({ ...camera, angle: (turned * 180) / Math.PI }),
            )
          : []),
        ...turnedFigures
          .filter(({ guards }) => guards)
          .map(({ turned, ...at }) => watch.torchOf(at, turned)),
      ]
      return {
        windows: [
          {
            seen: [
              insideOf(middle.x, size.width / zoom, 0, SIZE.width),
              insideOf(middle.y, size.height / zoom, 0, SIZE.height),
              size.height / zoom,
            ],
          },
        ],
        pixel: 1 / zoom,
        night: night ? (watch.isSneaking() ? SNEAKED : WATCHED) : 1,
        sneaking: watch.isSneaking(),
        lights: night ? lights.map(shining) : [],
        figures: turnedFigures.map(
          ({ nickname, guards, x, y, turned, carries, out, lit, hanging }) => ({
            name: nickname,
            guards,
            x: tenth(x),
            y: tenth(y),
            angle: inTurns(turned),
            carries,
            out,
            bar: out ? 0 : lit > 0 ? lit : hanging,
            barColour: lit > 0 ? P.lit : P.hanging,
          }),
        ),
        cameras: turnedCameras.map(({ number, turned }) => ({
          ...MUSEUM.cameras[number],
          number: number + 1,
          angle: inTurns(turned),
          own: ownCamera?.number === number,
          on: power,
        })),
        pictures: places.all.map((place) => ({
          x: MUSEUM.places[place].x,
          y: MUSEUM.places[place].y,
          picture: places.empty.includes(place) ? null : MUSEUM.places[place].picture,
        })),
        alarm: alarm && now < alarm.until ? { x: alarm.x, y: alarm.y } : null,
      }
    },
  })
  return {
    show: (next) => {
      shown = next
    },
    alarm: ({ x, y }) => {
      alarm = { x, y, until: performance.now() + ALARM_MILLIS }
    },
    measured: () => ({
      picturesPerSecond: Math.round(picturesPerSecond),
      corrected: watch.corrected(),
    }),
    stop,
  }
}

/** The whole building small in the 3D show, with the pictures and everybody this device knows of. */
export function startMuseumPlan(element: Element, watch: MuseumWatch, me: string | null) {
  return startField3d({
    element,
    game: 'museumNight',
    part: 'map',
    everyMillis: MAP_MILLIS,
    scenery: () => MUSEUM,
    picture: (size) => {
      const { all, empty } = watch.places()
      return {
        windows: [{ seen: wholeField(size, SIZE) }],
        dots: [
          ...all.map((place) => ({
            x: MUSEUM.places[place].x,
            y: MUSEUM.places[place].y - 13,
            size: 20,
            edge: P.textEdge,
            colour: empty.includes(place) ? P.planGone : P.planPicture,
          })),
          ...watch.figures().map(({ nickname, x, y, guards }) => ({
            x: Math.round(x),
            y: Math.round(y),
            size: DOT,
            edge: nickname === me ? P.alarm : P.textEdge,
            colour: guards ? P.planGuard : P.planSneaker,
          })),
        ],
      }
    },
  })
}
