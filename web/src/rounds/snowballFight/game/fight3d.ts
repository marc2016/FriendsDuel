import type { SeenThrower } from '@/generated/messages'
import { NAMES, SNOWBALL_FIGHT_PALETTE as P } from '@/looks/snowballFight/palette'
import { startField3d, tenth } from '@/looks/stage3d/fields'
import type { FightGame } from './FightGame'
import type { Ended, FightWatch } from './FightWatch'
import {
  FULL_WALL,
  LENGTH,
  PICTURE,
  SAFE_MILLIS,
  WIDTH,
  fallenFrom,
  formedSize,
  inPicture,
  placeOf,
  placeOfWalk,
  radiusOf,
  sizeOf,
  wholePicture,
  type Place,
} from './field'

// The same times as in FightGame.ts.
const NOTE_MILLIS = 1100
const BURST_MILLIS = 450

type Falling = { at: number; from: Place; radius: number }
type Burst = { at: number; from: Place; size: number }
type Note = { at: number; from: Place; text: string; colour: string; high: number }

const EDGE = inPicture({ x: 0, z: 0, height: 0 })
const FAR_EDGE = inPicture({ x: LENGTH, z: WIDTH, height: 0 })
const SCENERY = {
  ...PICTURE,
  left: EDGE.x,
  back: EDGE.y,
  right: FAR_EDGE.x,
  front: FAR_EDGE.y,
}

/** The foot of a place in the picture, and how far above it the place is. */
function standing(place: Place) {
  const ground = inPicture({ ...place, height: 0 })
  return {
    x: tenth(ground.x),
    y: tenth(ground.y),
    up: tenth(ground.y - inPicture(place).y),
  }
}

/** Shows the snowy field in the 3D show, with the same functions as `startFight` of FightGame.ts. */
export function startFight(parent: HTMLElement, watch: FightWatch): FightGame {
  let falling: Falling[] = []
  let bursts: Burst[] = []
  let notes: Note[] = []

  const showEnd = ({ end, x, z, height, points, thrown }: Ended, now: number) => {
    const size = sizeOf(thrown.kind)
    const from = { x, z, height: Math.max(0, height) }
    if (end === 'FELL_APART') {
      // The pieces drop straight down from where the ball fell apart.
      for (let piece = 0; piece < 3 + size; piece += 1) {
        const beside = ((piece * 7) % 5) - 2
        falling.push({
          at: now - piece * 12,
          from: { ...from, x: x + (beside * size) / 60, z: z + ((piece % 3) - 1) / 8 },
          radius: 1.2 + (piece % 3) * 0.5,
        })
      }
      return
    }
    bursts.push({ at: now, from, size })
    if (points > 0) {
      const mine = thrown.nickname === watch.me()
      const colour = mine ? P.gold : NAMES[thrown.team]
      notes.push({ at: now, from, text: `+${points}`, colour, high: 16 + size * 2 })
    } else if (end === 'BALLOON') {
      notes.push({ at: now, from, text: 'Riesenball!', colour: P.gold, high: 20 })
    }
  }

  const thrownBy = (thrower: SeenThrower) => {
    const { nickname, team, walk, duckedAt, frozenUntil, balls } = thrower
    const time = watch.time()
    const ducked = duckedAt !== null
    const frozen = watch.isFrozen(thrower)
    const walks = !ducked && (walk.speedX !== 0 || walk.speedZ !== 0) && watch.isPlayed()
    const { x, y } = standing(placeOfWalk(walk, Math.max(0, time)))
    const formed = ducked && balls.length < 3 ? formedSize(duckedAt, time) : 0
    return {
      name: nickname,
      colour: nickname === watch.me() ? P.gold : NAMES[team],
      x,
      y,
      leftSide: walk.leftSide,
      way: walks ? Math.atan2(walk.speedZ, walk.speedX) : null,
      ducked,
      frozen,
      safe: frozenUntil > 0 && !frozen && time < frozenUntil + SAFE_MILLIS,
      growing: formed > 0 ? radiusOf(formed) : 0,
    }
  }

  const stop = startField3d({
    element: parent,
    game: 'snowballFight',
    scenery: () => SCENERY,
    picture: ({ width, height }) => {
      const now = performance.now()
      watch.advance()
      watch.takeEnds().forEach((ended) => showEnd(ended, now))
      const pieces = falling.map((piece) => ({
        ...piece,
        place: { ...piece.from, height: fallenFrom(piece.from.height, now - piece.at) },
      }))
      for (const { place } of pieces.filter(({ place }) => place.height <= 0)) {
        bursts.push({ at: now, from: place, size: 0 })
      }
      falling = falling.filter((_, index) => pieces[index].place.height > 0)
      bursts = bursts.filter(({ at }) => now - at < BURST_MILLIS)
      notes = notes.filter(({ at }) => now - at < NOTE_MILLIS)
      const { left, top, scale } = wholePicture({ width, height })
      const balloon = watch.balloon()
      return {
        windows: [
          { seen: [left + width / scale / 2, top + height / scale / 2, height / scale] },
        ],
        pixel: 1 / scale,
        throwers: watch.allThrowers().map(thrownBy),
        walls: watch.walls().map(({ x, z, left: stands }) => ({
          ...standing({ x, z, height: 0 }),
          part: Math.ceil((stands / FULL_WALL) * 3),
        })),
        balls: [
          ...watch.shownBalls().map((ball) => ({
            ...standing(placeOf(ball, watch.shownTime())),
            radius: radiusOf(sizeOf(ball.kind)),
            giant: ball.kind === 'GIANT',
          })),
          ...pieces
            .filter(({ place }) => place.height > 0)
            .map(({ place, radius }) => ({ ...standing(place), radius, giant: false })),
        ],
        balloon: balloon ? standing(balloon) : null,
        bursts: bursts.map(({ at, from, size }) => ({
          ...standing(from),
          size,
          part: (now - at) / BURST_MILLIS,
        })),
        notes: notes.map(({ at, from, ...note }) => ({
          ...standing(from),
          ...note,
          part: (now - at) / NOTE_MILLIS,
        })),
        aim: watch.preview().map(standing),
      }
    },
  })
  return {
    inPixels: ({ x, y }) => {
      const { scale } = wholePicture({ width: parent.clientWidth, height: parent.clientHeight })
      return { x: x / scale, y: y / scale }
    },
    stop,
  }
}
