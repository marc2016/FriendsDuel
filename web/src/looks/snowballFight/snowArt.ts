import type { Art } from '@/looks/alienAlarm/alienArt'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { SNOWBALL_FIGHT_PALETTE as P } from './palette'

const SNOW = '#ffffff'
const SHADE = '#c3dcf2'
const DEEP = '#93b8dc'
const ROPE = '#5a3a2a'

function disc(paint: Paint, middleX: number, middleY: number, radius: number, colour: string) {
  for (let y = -radius; y < radius; y += 1) {
    const half = Math.round(Math.sqrt(radius * radius - (y + 0.5) * (y + 0.5)))
    paint(middleX - half, middleY + y, half * 2, 1, colour)
  }
}

/** A snowball around the place 0, 0. A giant one sparkles golden, so that everyone knows it. */
export function drawBall(paint: Paint, radius: number, giant = false) {
  disc(paint, 0, 0, radius + 1, giant ? P.gold : P.ink)
  disc(paint, 0, 0, radius, SHADE)
  if (radius > 1) {
    disc(paint, -1, -1, radius - 1, SNOW)
  }
}

/** A snowball of this radius as a still picture for the page. */
export function ballArt(radius: number, giant: boolean): Art {
  const size = (radius + 1) * 2
  return {
    width: size,
    height: size,
    draw: (paint) => drawBall((x, y, ...rest) => paint(x, y - size / 2, ...rest), radius, giant),
  }
}

export const WALL = { width: 16, height: 46 }

/**
 * A wall seen from the side and from above, its foot at the lower edge. The fewer parts of it are
 * left, the lower and the more ragged it is.
 *
 * @param part how much of it stands: 3 all of it, 1 the last bit, 0 only a heap
 */
export function drawWall(paint: Paint, part: 0 | 1 | 2 | 3) {
  const high = [3, 8, 13, 18][part]
  const deep = 25
  const top = WALL.height - deep - high
  paint(1, top, 14, deep + high, P.ink)
  paint(2, top + 1, 12, deep, SNOW)
  paint(2, top + deep, 12, high - 1, SHADE)
  for (let row = 5; row < high - 2; row += 6) {
    paint(2, top + deep + row, 12, 1, DEEP)
    paint(row % 12 === 5 ? 6 : 10, top + deep + row - 5, 1, 5, DEEP)
  }
  paint(10, top + 3, 3, deep - 6, '#e4f0fb')
  if (part < 3) {
    const holes: [number, number, number][] = [
      [3, 4, 5],
      [8, 13, 4],
      [2, 18, 6],
    ]
    holes.slice(0, 3 - part).forEach(([x, y, width]) => {
      paint(x, top + y, width, 3, DEEP)
      paint(x + 1, top + y + 3, width - 1, 2, SHADE)
    })
  }
}

export const BALLOON = { width: 28, height: 54 }

/** The balloon with its giant snowball, whose middle is 14 pixels above the lower edge. */
export function drawBalloon(paint: Paint) {
  disc(paint, 14, 12, 12, P.ink)
  disc(paint, 14, 12, 11, '#ff5a5f')
  paint(8, 5, 4, 5, '#ffb0b4')
  paint(12, 23, 4, 3, P.ink)
  paint(13, 26, 2, 5, ROPE)
  drawBall((x, y, ...rest) => paint(x + 14, y + 40, ...rest), 11, true)
}

export const HEAP = { width: 34, height: 12 }

/** The snow that somebody ducks behind while forming a ball. */
export function drawHeap(paint: Paint) {
  paint(3, 5, 28, 7, DEEP)
  paint(6, 2, 20, 10, SHADE)
  paint(9, 1, 12, 5, SNOW)
  paint(5, 6, 22, 3, SNOW)
  paint(1, 9, 32, 3, SHADE)
}

export const ICE = { width: 36, height: 46 }

/** The ice around somebody who was hit; what is in it stays to be seen. */
export function drawIce(paint: Paint) {
  paint(3, 0, 30, 2, P.frozen)
  paint(0, 3, 2, 40, P.frozen)
  paint(34, 3, 2, 40, P.frozen)
  paint(3, 44, 30, 2, P.frozen)
  paint(2, 2, 32, 42, 'rgba(127, 212, 255, 0.45)')
  paint(6, 6, 3, 14, 'rgba(255, 255, 255, 0.8)')
  paint(11, 6, 2, 6, 'rgba(255, 255, 255, 0.8)')
}

export const SHADOW = { width: 16, height: 6 }

export function drawShadow(paint: Paint) {
  paint(3, 0, 10, 6, P.shadow)
  paint(0, 2, 16, 2, P.shadow)
  paint(1, 1, 14, 4, P.shadow)
}
