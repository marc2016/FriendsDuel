import { WAVELENGTH_PALETTE as COLOURS } from '@/looks/wavelengthPalette'
import { clampToDial, zoneAt } from '@/rounds/sameWavelength/zones'

/** The dial is drawn on this small grid and enlarged, so that every pixel stays a square. */
export const DIAL_WIDTH = 240
export const DIAL_HEIGHT = 126

const CENTRE_X = DIAL_WIDTH / 2
const CENTRE_Y = 118
const RADIUS = 108

export type DialPicture = {
  /** Where the big needle stands, if anywhere. */
  needle: number | null
  dots: { position: number; colour: string }[]
  target: number | null
  /** How far the flap over the target is open, from 0 to 1. */
  open?: number
}

/** The position on the scale that a point of the picture belongs to, in shares of its size. */
export function positionAt(x: number, y: number) {
  const across = x * DIAL_WIDTH - CENTRE_X
  const up = Math.max(0, CENTRE_Y - y * DIAL_HEIGHT)
  const angle = Math.atan2(up, across)
  return clampToDial(100 - (angle / Math.PI) * 100)
}

function placeOf(position: number, distance: number): [number, number] {
  const angle = (position / 100) * Math.PI
  return [CENTRE_X - Math.cos(angle) * distance, CENTRE_Y - Math.sin(angle) * distance]
}

export function drawDial(
  context: CanvasRenderingContext2D,
  { needle, dots, target, open = 1 }: DialPicture,
) {
  const box = (x: number, y: number, width: number, height: number, colour: string) => {
    context.fillStyle = colour
    context.fillRect(Math.round(x), Math.round(y), width, height)
  }
  context.clearRect(0, 0, DIAL_WIDTH, DIAL_HEIGHT)
  for (let y = 0; y < CENTRE_Y; y++) {
    for (let x = 0; x < DIAL_WIDTH; x++) {
      const colour = fanColour(x + 0.5, y + 0.5, target, open)
      if (colour) box(x, y, 1, 1, colour)
    }
  }
  for (let position = 0; position <= 100; position += 12.5) {
    for (let step = 0; step < 6; step++) {
      const [x, y] = placeOf(position, RADIUS - 8 - step)
      box(x - 0.5, Math.min(y, CENTRE_Y - 1), 1, 1, COLOURS.mark)
    }
  }
  for (const { position, colour } of dots) {
    const [x, y] = placeOf(position, RADIUS - 22)
    box(x - 5, y - 5, 10, 10, COLOURS.ink)
    box(x - 3, y - 3, 6, 6, colour)
  }
  if (needle !== null) {
    for (const [thick, colour] of [
      [5, COLOURS.ink],
      [3, COLOURS.needle],
    ] as const) {
      for (let distance = 0; distance < RADIUS - 12; distance++) {
        const [x, y] = placeOf(needle, distance)
        box(x - thick / 2, Math.min(y - thick / 2, CENTRE_Y - thick), thick, thick, colour)
      }
    }
  }
  box(CENTRE_X - 11, CENTRE_Y - 11, 22, 11, COLOURS.ink)
  box(CENTRE_X - 9, CENTRE_Y - 9, 18, 9, COLOURS.needle)
  box(CENTRE_X - 7, CENTRE_Y - 8, 8, 2, COLOURS.needleLight)
  box(0, CENTRE_Y, DIAL_WIDTH, 2, COLOURS.ink)
  box(4, CENTRE_Y + 2, DIAL_WIDTH - 8, 5, COLOURS.floor)
  box(4, CENTRE_Y + 2, DIAL_WIDTH - 8, 1, COLOURS.floorLight)
}

function fanColour(x: number, y: number, target: number | null, open: number) {
  const distance = Math.hypot(x - CENTRE_X, y - CENTRE_Y)
  if (distance > RADIUS + 3) return null
  if (distance > RADIUS + 1.5) return COLOURS.ink
  if (distance > RADIUS - 2.5) return COLOURS.rim
  if (distance > RADIUS - 4) return COLOURS.ink
  const position = 100 - (Math.atan2(CENTRE_Y - y, x - CENTRE_X) / Math.PI) * 100
  // The flap opens from the target to both sides.
  if (target !== null && Math.abs(position - target) <= open * 13) {
    const zone = zoneAt(target, position)
    if (zone) return COLOURS[zone]
  }
  const colours = Math.floor(position / 5) % 2 ? COLOURS.fanAlternate : COLOURS.fan
  return colours[Math.min(colours.length - 1, Math.floor((position / 100) * colours.length))]
}
