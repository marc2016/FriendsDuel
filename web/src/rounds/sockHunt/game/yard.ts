import { spreadIn } from '../../moving/spread'
import type { Sock, SockDistance } from '../../../generated/messages'

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }

/** The yard in pixels, the same as in SockHuntRules.java. */
export const YARD: Size = { width: 480, height: 360 }
export const CAT: Point = { x: 420, y: 303 }

const OUTSIDE = 40
const HALF_SOCK = { width: 9, height: 8.5 }
/** How many pixels of the yard one pixel of a sock takes, as in SockDistance.java. */
export const SCALE: Record<SockDistance, number> = { NEAR: 3, MIDDLE: 2, FAR: 1.5 }
export const NEAREST_FIRST: SockDistance[] = ['NEAR', 'MIDDLE', 'FAR']

/** So much of the yard a phone shows at a time. */
const CLOSE_UP_WIDTH = 260

export function fliesAt({ start, millis }: Sock, time: number) {
  return time >= start && time <= start + millis
}

/** Where the middle of a sock is, worked out as in Sock.java. */
export function placeOf(sock: Sock, time: number): Point {
  const part = (time - sock.start) / sock.millis
  const way = part * (YARD.width + 2 * OUTSIDE) - OUTSIDE
  return {
    x: sock.leftwards ? YARD.width - way : way,
    y: sock.y + sock.swing * Math.sin(2 * Math.PI * sock.waves * part),
  }
}

export function isOver(sock: Sock, time: number, point: Point) {
  const place = placeOf(sock, time)
  const scale = SCALE[sock.distance]
  return (
    Math.abs(point.x - place.x) <= HALF_SOCK.width * scale &&
    Math.abs(point.y - place.y) <= HALF_SOCK.height * scale
  )
}

export function looksLike(sock: Sock, other: Sock) {
  return sock.colour === other.colour && sock.dotted === other.dotted
}

export function within({ x, y }: Point): Point {
  return {
    x: Math.min(YARD.width, Math.max(0, x)),
    y: Math.min(YARD.height, Math.max(0, y)),
  }
}

/** What part of the yard a picture shows, and how many of its pixels one of the yard takes. */
export type Part = { left: number; top: number; scale: number }

/** The whole yard, spread over a wide picture as far as it may be, in the middle of it. */
export function wholeYard({ width, height }: Size): Part {
  const spread = spreadIn({ width, height }, YARD)
  const scale = Math.min(width / (YARD.width * spread), height / YARD.height) || 1
  return {
    left: (YARD.width - width / scale) / 2,
    top: (YARD.height - height / scale) / 2,
    scale,
  }
}

/** A part of the yard around a place, which never shows anything outside. */
export function closeUp({ width, height }: Size, middle: Point): Part {
  const scale = Math.max(width / CLOSE_UP_WIDTH, height / YARD.height) || 1
  const inside = (wanted: number, shown: number, all: number) =>
    Math.min(all - shown, Math.max(0, wanted - shown / 2))
  return {
    left: inside(middle.x, width / scale, YARD.width),
    top: inside(middle.y, height / scale, YARD.height),
    scale,
  }
}
