import { GRID_WIDTH } from '@/avatar/pixel/grid'
import type { IntroMoment } from './introTimeline'

// Where everything of the red carpet is at a given moment, the same in every look: a scene of
// 400 × 225 units with the limousine, the arriving star and the photographers. Every position
// follows from the time alone, so every screen shows the same frame. Pixel rounds the positions
// to whole pixels; Trickfilm moves smoothly.

export const SCENE_WIDTH = 400
export const SCENE_HEIGHT = 225

export const CARPET_FLOOR = 178
export const CARPET_START = 96
export const DOOR_X = 330
export const BUILDING_TOP = 20
const LIMO_STOP = 10
const FIGURE_OUT_X = 98

// Within one arrival of four seconds.
export const DRIVE_IN = [0, 1_100] as const
export const STEP_OUT = [1_100, 1_500] as const
export const DRIVE_OFF = [1_700, 2_700] as const
export const WALK = [1_500, 3_400] as const
export const GO_IN = [3_400, 3_900] as const
export const NAME_TAG = [1_300, 3_500] as const
export const WAVE = [2_500, 3_000] as const
export const FLASH_MILLIS = 140
export const ARRIVAL_FLASHES = [1_750, 2_000, 2_300, 2_550, 2_800, 3_050, 3_300]
export const OPENING_FLASHES: [number, number][] = [
  [900, 1],
  [1_300, 3],
  [1_700, 0],
  [2_000, 2],
  [2_400, 1],
]

/** Where the photographers stand, from left to right. */
export const PHOTOGRAPHER_XS = [140, 186, 232, 290]

export function progress(t: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (t - from) / (to - from)))
}

export function between(t: number, from: number, to: number) {
  return t >= from && t < to
}

export const easeOut = (p: number) => 1 - (1 - p) ** 3
export const easeIn = (p: number) => p ** 3

/** The left end of the limousine: it drives in, waits while the star steps out and drives off. */
export function limousineX(t: number) {
  if (t < DRIVE_OFF[0]) {
    return -170 + (LIMO_STOP + 170) * easeOut(progress(t, ...DRIVE_IN))
  }
  return LIMO_STOP + (SCENE_WIDTH + 20 - LIMO_STOP) * easeIn(progress(t, ...DRIVE_OFF))
}

/** The left edge of the arriving star on the carpet. */
export function starX(t: number) {
  return FIGURE_OUT_X + (DOOR_X - FIGURE_OUT_X) * progress(t, ...WALK)
}

/** How far the star still sits low in the car while stepping out. */
export function starRising(t: number) {
  return 18 * (1 - easeOut(progress(t, ...STEP_OUT)))
}

export function limousineDoorOpen(t: number) {
  return between(t, STEP_OUT[0], DRIVE_OFF[0])
}

export function limousineDriving(t: number) {
  return !between(t, DRIVE_IN[1], DRIVE_OFF[0])
}

/** The flash that is going off, by the photographer nearest to the star, and how long ago. */
export function activeFlash(moment: IntroMoment, figureX: (t: number) => number = starX) {
  const flashes: [number, number][] =
    moment.part === 'opening'
      ? OPENING_FLASHES
      : moment.part === 'arrival'
        ? ARRIVAL_FLASHES.map((at) => [at, nearestPhotographer(figureX(at))])
        : []
  const hit = flashes.find(([at]) => between(moment.at, at, at + FLASH_MILLIS))
  return hit && { by: hit[1], since: moment.at - hit[0] }
}

function nearestPhotographer(x: number) {
  const centre = x + GRID_WIDTH / 2
  let nearest = 0
  PHOTOGRAPHER_XS.forEach((photographerX, index) => {
    if (Math.abs(photographerX + 5 - centre) < Math.abs(PHOTOGRAPHER_XS[nearest] + 5 - centre)) {
      nearest = index
    }
  })
  return nearest
}
