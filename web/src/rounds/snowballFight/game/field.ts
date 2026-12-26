import type { SnowballKind, Snowball, SnowballFightView, Walk } from '@/generated/messages'

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }
/** A place in metres: along the field from the left, across it from the back, above the ground. */
export type Place = { x: number; z: number; height: number }

// In metres and seconds, the same as in SnowballFightRules.java.
export const LENGTH = 24
export const WIDTH = 11
export const GRAVITY = 9.81
export const HAND_HEIGHT = 1.6
const NEAREST_TO_EDGE = 0.8
const FARTHEST_FROM_EDGE = 8.2
const BESIDE = 0.6
export const WALKING_SPEED = 0.5
const SLOWEST = 5
const FASTEST = 18
export const FULL_POWER = 1000
export const MOST_ASIDE = 750
export const MOST_BALLS = 3
const LARGEST = 5
const FORM_MILLIS = 600
export const SAFE_MILLIS = 1200
const BALLOON_MILLIS = 9000
const BALLOON_TO = 7
export const FULL_WALL = 10

/** The two ways to throw, in tenths of a degree above the ground. */
export const RISES = { flat: 120, high: 500 } as const
export type Throw = keyof typeof RISES

// How the field is seen: from the side and a little from above. A metre along the field and one
// upwards are equally long, so that a throw straight across keeps its true shape.
export const PICTURE: Size = { width: 480, height: 270 }
export const METRE = 18
const METRE_ACROSS = 11
const LEFT = (PICTURE.width - LENGTH * METRE) / 2
/** Where the edge at the back is in the picture. */
export const BACK = 124

export function inPicture({ x, z, height }: Place): Point {
  return { x: LEFT + x * METRE, y: BACK + z * METRE_ACROSS - height * METRE }
}

const SIZES: Record<SnowballKind, number> = {
  SIZE_1: 1,
  SIZE_2: 2,
  SIZE_3: 3,
  SIZE_4: 4,
  SIZE_5: 5,
  GIANT: 5,
}

export function sizeOf(kind: SnowballKind) {
  return SIZES[kind]
}

/** The size of a ball in the picture, in pixels from its middle. */
export function radiusOf(size: number) {
  return size + 2
}

/** How large the ball has become that was begun then; 0 as long as there is none. */
export function formedSize(duckedAt: number, time: number) {
  return Math.min(LARGEST, Math.max(0, Math.floor((time - duckedAt) / FORM_MILLIS)))
}

/** Where a ball is, worked out as in Snowball.java. */
export function placeOf(ball: Snowball, time: number): Place {
  const seconds = (time - ball.thrownAt) / 1000
  return {
    x: ball.x + ball.speedX * seconds,
    z: ball.z + ball.speedZ * seconds,
    height: ball.height + ball.speedUp * seconds - (GRAVITY / 2) * seconds * seconds,
  }
}

/** How high something still is that begins to fall straight down. */
export function fallenFrom(height: number, millis: number) {
  const seconds = millis / 1000
  return Math.max(0, height - (GRAVITY / 2) * seconds * seconds)
}

function between(least: number, most: number, wanted: number) {
  return Math.min(most, Math.max(least, wanted))
}

/** Where a player is, worked out as in Walk.java. */
export function placeOfWalk(walk: Walk, time: number): Place {
  const seconds = Math.max(0, time - walk.since) / 1000
  const x = walk.x + walk.speedX * seconds
  const fromEdge = between(NEAREST_TO_EDGE, FARTHEST_FROM_EDGE, walk.leftSide ? x : LENGTH - x)
  return {
    x: walk.leftSide ? fromEdge : LENGTH - fromEdge,
    z: between(BESIDE, WIDTH - BESIDE, walk.z + walk.speedZ * seconds),
    height: 0,
  }
}

export function stoppedAt(walk: Walk, time: number): Walk {
  const { x, z } = placeOfWalk(walk, time)
  return { ...walk, x, z, speedX: 0, speedZ: 0, since: time }
}

export function turnedAt(walk: Walk, time: number, degrees: number): Walk {
  const angle = (degrees * Math.PI) / 180
  return {
    ...stoppedAt(walk, time),
    speedX: Math.cos(angle) * WALKING_SPEED,
    speedZ: Math.sin(angle) * WALKING_SPEED,
  }
}

export type Aim = { aside: number; power: number }

/** So far has to be pulled for the hardest throw, in pixels of the picture. */
const FULL_PULL = 130
/** Less than this is a slip of the finger, no throw. */
export const LEAST_PULL = 10

/** The aim for a pull like on a slingshot: the ball goes the opposite way. */
export function aimOf(pull: Point, leftSide: boolean): Aim {
  const along = ((0 - pull.x) / METRE) * (leftSide ? 1 : -1)
  const across = (0 - pull.y) / METRE_ACROSS
  const degrees = (Math.atan2(across, along) * 180) / Math.PI
  return {
    aside: between(-MOST_ASIDE, MOST_ASIDE, Math.round(degrees * 10)),
    power: Math.round(between(0, 1, Math.hypot(pull.x, pull.y) / FULL_PULL) * FULL_POWER),
  }
}

/** The first part of the way that a throw would take, as places for dots. */
export function previewOf(from: Place, { aside, power }: Aim, rise: number, leftSide: boolean) {
  const speed = SLOWEST + ((FASTEST - SLOWEST) * power) / FULL_POWER
  const up = (rise * Math.PI) / 1800
  const side = (aside * Math.PI) / 1800
  const along = Math.cos(up) * speed
  return Array.from({ length: 9 }, (_, dot): Place => {
    const seconds = 0.06 * (dot + 1)
    return {
      x: from.x + (leftSide ? 1 : -1) * Math.cos(side) * along * seconds,
      z: from.z + Math.sin(side) * along * seconds,
      height: HAND_HEIGHT + Math.sin(up) * speed * seconds - (GRAVITY / 2) * seconds * seconds,
    }
  })
}

type Balloon = SnowballFightView['balloons'][number]

export function balloonAt({ x, z, start, caught }: Balloon, time: number): Place | undefined {
  const part = (time - start) / BALLOON_MILLIS
  return caught || part < 0 || part > 1 ? undefined : { x, z, height: BALLOON_TO * part }
}

/** Which part of the picture is shown at which scale: always all of it, in the middle. */
export function wholePicture({ width, height }: Size) {
  const scale = Math.min(width / PICTURE.width, height / PICTURE.height) || 1
  return {
    left: (PICTURE.width - width / scale) / 2,
    top: (PICTURE.height - height / scale) / 2,
    scale,
  }
}
