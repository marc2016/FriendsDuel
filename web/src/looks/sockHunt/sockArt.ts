import type { SockColour } from '@/generated/messages'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import type { Art } from '@/looks/alienAlarm/alienArt'
import { shade } from '@/looks/towerDefensePalette'
import { SOCKS } from './palette'

const INK = '#05030c'
const WHITE = '#ffffff'
const FEATHER = '#d8e4ff'
const FEATHER_SHADE = '#b8c8f0'
const TONGUE = '#ff7a86'
const WOOD = '#e8b878'
const WOOD_SHADE = '#b8804a'
const SPRING = '#d8d3f0'

/** The picture of a sock; the middle of the sock itself is the middle of the picture. */
export const SOCK = { width: 36, height: 37 }
const LEFT = 8
const TOP = 10

export type SockLook = { colour: SockColour; dotted: boolean }

/** Flying to the right with the wing up or down, or caught with a peg and without a wing. */
export type SockPose = 'up' | 'down' | 'caught'

function drawWing(paint: Paint, up: boolean) {
  if (up) {
    paint(-4, -3, 4, 10, INK)
    paint(0, 1, 4, 8, INK)
    paint(-7, -3, 4, 6, INK)
    paint(-3, -2, 2, 8, WHITE)
    paint(-1, 2, 4, 6, WHITE)
    paint(-6, -2, 3, 4, FEATHER)
    paint(-3, 5, 2, 1, FEATHER_SHADE)
  } else {
    paint(-5, 5, 8, 5, INK)
    paint(-7, 8, 6, 6, INK)
    paint(-4, 6, 7, 3, WHITE)
    paint(-6, 9, 4, 4, FEATHER)
    paint(-2, 8, 4, 1, FEATHER_SHADE)
  }
}

function drawPeg(paint: Paint, x: number, y: number) {
  paint(x - 1, y - 1, 6, 13, INK)
  paint(x, y, 2, 11, WOOD)
  paint(x + 2, y, 2, 11, WOOD_SHADE)
  paint(x - 1, y + 4, 6, 2, SPRING)
}

/** Draws a sock into a picture of the size of {@link SOCK}. */
export function drawSock(onPicture: Paint, { colour, dotted }: SockLook, pose: SockPose) {
  const { plain, light } = SOCKS[colour]
  const paint: Paint = (x, y, width, height, fill) =>
    onPicture(x + LEFT, y + TOP, width, height, fill)
  if (pose !== 'caught') {
    drawWing(paint, pose === 'up')
  }
  paint(2, 0, 10, 16, INK)
  paint(2, 9, 16, 8, INK)
  paint(1, 0, 12, 5, INK)
  paint(3, 4, 8, 12, plain)
  paint(3, 10, 14, 6, plain)
  paint(2, 1, 10, 3, light)
  paint(2, 3, 10, 1, shade(light, -0.2))
  paint(14, 10, 3, 6, light)
  paint(3, 12, 3, 4, light)
  paint(3, 15, 14, 1, shade(plain, -0.35))
  paint(3, 4, 1, 8, shade(plain, 0.4))
  if (dotted) {
    paint(8, 11, 2, 2, light)
    paint(11, 13, 2, 2, light)
    paint(5, 10, 1, 1, light)
  } else {
    paint(7, 10, 2, 5, light)
    paint(11, 10, 2, 5, light)
  }
  paint(5, 5, 3, 4, WHITE)
  paint(9, 5, 2, 4, WHITE)
  if (pose === 'caught') {
    paint(5, 7, 2, 2, INK)
    paint(10, 7, 1, 2, INK)
    paint(6, 9, 4, 2, INK)
    paint(7, 10, 2, 1, TONGUE)
    drawPeg(paint, 6, -8)
  } else {
    paint(6, 6, 2, 2, INK)
    paint(10, 6, 1, 2, INK)
  }
}

export const PEG: Art = {
  width: 8,
  height: 14,
  draw: (paint) => drawPeg(paint, -2, -12),
}

export const CROSSHAIR = 30

/** The crosshair of a player in the own colour, around the middle of its picture. */
export function drawCrosshair(paint: Paint, colour: string) {
  const arms = [
    [-13, -2, 9, 4],
    [4, -2, 9, 4],
    [-2, -13, 4, 9],
    [-2, 4, 4, 9],
  ]
  for (const [x, y, width, height] of arms) {
    paint(x - 1, y - 1, width + 2, height + 2, INK)
  }
  for (const [x, y, width, height] of arms) {
    paint(x, y, width, height, colour)
  }
  paint(-1, -1, 2, 2, colour)
}

export const CAT = { width: 28, height: 24 }

/** The cat in its basket, around the middle of its head. */
export function drawCat(paint: Paint, awake: boolean) {
  const fur = '#ffa12e'
  const stripe = '#c86a10'
  const muzzle = '#fff0d8'
  paint(-10, -10, 6, 8, INK)
  paint(4, -10, 6, 8, INK)
  paint(-13, -5, 26, 15, INK)
  paint(-9, -8, 4, 6, fur)
  paint(5, -8, 4, 6, fur)
  paint(-12, -4, 24, 14, fur)
  paint(-3, -4, 2, 4, stripe)
  paint(1, -4, 2, 4, stripe)
  if (awake) {
    paint(-8, -1, 5, 5, WHITE)
    paint(4, -1, 5, 5, WHITE)
    paint(-6, 0, 2, 3, INK)
    paint(5, 0, 2, 3, INK)
  } else {
    paint(-8, 1, 5, 1, INK)
    paint(4, 1, 5, 1, INK)
  }
  paint(-4, 4, 9, 5, muzzle)
  paint(-1, 3, 3, 2, TONGUE)
  if (awake) {
    paint(-1, 6, 3, 3, INK)
  }
}
