import type { IslandBuilding, IslandResource, Team } from '@/generated/messages'
import type { Art } from '@/looks/alienAlarm/alienArt'
import type { Paint } from '@/looks/hideAndSeekWorld/propArt'
import { FIELD_TONES, ISLAND_PALETTE as P, TEAM_TONES } from './palette'

/** Half the width of a field and a quarter of its height, in drawn pixels. */
export const HALF_WIDTH = 24
export const QUARTER = 14

/** The rows of a hexagon that stands on a corner, grown by some pixels on every side. */
function hexagon(paint: Paint, middleX: number, middleY: number, grown: number, colour: string) {
  const tall = 2 * QUARTER + grown
  const wide = HALF_WIDTH + grown
  for (let y = -tall; y < tall; y += 1) {
    const slope = (tall - Math.abs(y + 0.5)) / (tall - QUARTER - grown / 2)
    const half = Math.round(wide * Math.min(1, slope))
    if (half > 0) paint(middleX - half, middleY + y, 2 * half, 1, colour)
  }
}

export function drawSea(paint: Paint, width: number, height: number) {
  paint(0, 0, width, height, P.sea)
  for (let y = 5; y < height; y += 11) {
    for (let x = (y * 7) % 29; x < width; x += 37) {
      paint(x, y, 7, 1, P.wave)
      paint(x + 5, y + 1, 5, 1, P.wave)
    }
  }
}

/** What lies around the island, drawn for every field before the fields themselves. */
export function drawShore(paint: Paint, x: number, y: number, part: 'shallow' | 'sand') {
  hexagon(paint, x, y, part === 'shallow' ? 11 : 6, part === 'shallow' ? P.shallow : P.sand)
}

function tree(paint: Paint, x: number, y: number) {
  const { light, dark } = FIELD_TONES.WOOD
  paint(x - 1, y - 3, 2, 3, '#5a3a2a')
  paint(x - 5, y - 6, 10, 3, dark)
  paint(x - 4, y - 9, 8, 3, dark)
  paint(x - 2, y - 12, 4, 3, dark)
  paint(x - 4, y - 6, 4, 1, light)
  paint(x - 3, y - 9, 3, 1, light)
  paint(x - 1, y - 12, 2, 1, light)
}

function bricks(paint: Paint, x: number, y: number) {
  const { light, dark } = FIELD_TONES.CLAY
  paint(x - 7, y - 8, 14, 8, dark)
  for (const [left, top, wide] of [
    [-6, -7, 5],
    [0, -7, 6],
    [-6, -3, 3],
    [-2, -3, 5],
    [4, -3, 2],
  ]) {
    paint(x + left, y + top, wide, 3, light)
  }
}

function sheaf(paint: Paint, x: number, y: number) {
  const { light, dark } = FIELD_TONES.GRAIN
  for (const stalk of [-4, -1, 2]) {
    paint(x + stalk, y - 7, 1, 7, dark)
    paint(x + stalk - 1, y - 11, 3, 5, light)
    paint(x + stalk, y - 12, 1, 1, light)
    paint(x + stalk, y - 9, 1, 1, dark)
  }
}

function rock(paint: Paint, x: number, y: number) {
  const { light, dark } = FIELD_TONES.STONE
  for (let row = 0; row < 10; row += 1) {
    const half = 1 + Math.floor((row * 7) / 10)
    paint(x - half, y - 10 + row, 2 * half, 1, dark)
    paint(x - half, y - 10 + row, half, 1, light)
  }
  paint(x - 1, y - 10, 2, 2, '#ffffff')
}

const MOTIFS: Record<IslandResource, (paint: Paint, x: number, y: number) => void> = {
  WOOD: tree,
  CLAY: bricks,
  GRAIN: sheaf,
  STONE: rock,
}

/** Where the motifs of a field stand around its number. */
const AROUND = [
  [0, -11],
  [-14, 3],
  [14, 3],
  [-7, 21],
  [7, 21],
]

type Yields = 'hot' | 'cold'

export function drawField(
  paint: Paint,
  x: number,
  y: number,
  resource: IslandResource,
  number: number,
  yields: Yields = 'cold',
) {
  const { base, dark } = FIELD_TONES[resource]
  hexagon(paint, x, y, 0, yields === 'hot' ? P.shine : dark)
  hexagon(paint, x, y, yields === 'hot' ? -3 : -1, base)
  for (const [aside, down] of AROUND) {
    MOTIFS[resource](paint, x + aside, y + down)
  }
  drawDie(paint, x - 8, y - 8, number, yields === 'hot')
}

/** Which of the nine places of a die carry a pip. */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

export const DIE_SIZE = 16

export function drawDie(paint: Paint, left: number, top: number, number: number, hot = false) {
  paint(left + 1, top, 14, 16, P.ink)
  paint(left, top + 1, 16, 14, P.ink)
  paint(left + 1, top + 1, 14, 14, hot ? P.hot : P.die)
  paint(left + 1, top + 13, 14, 2, hot ? P.hotShade : P.dieShade)
  for (const place of PIPS[number] ?? []) {
    paint(left + 3 + (place % 3) * 4, top + 2 + Math.floor(place / 3) * 4, 2, 2, P.pip)
  }
}

type Spot = { x: number; y: number }

/** A road between two corners, a little shorter so that a house has room at its ends. */
export function drawRoad(paint: Paint, from: Spot, to: Spot, team: Team) {
  const { base, light } = TEAM_TONES[team]
  const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))
  const line = (size: number, colour: string, shift = 0) => {
    for (let step = 5; step <= steps - 5; step += 1) {
      const x = Math.round(from.x + ((to.x - from.x) * step) / steps)
      const y = Math.round(from.y + ((to.y - from.y) * step) / steps)
      paint(x - Math.floor(size / 2), y - Math.floor(size / 2) + shift, size, size, colour)
    }
  }
  line(8, P.ink)
  line(5, base)
  line(2, light, -1)
}

export const HOUSE = { width: 18, height: 19 }
export const CASTLE = { width: 24, height: 25 }

/** A village around the middle of its lower edge. */
export function drawVillage(paint: Paint, x: number, y: number, team: Team) {
  const { base, light, dark } = TEAM_TONES[team]
  paint(x - 7, y - 11, 14, 11, P.ink)
  paint(x - 6, y - 10, 12, 9, P.wall)
  paint(x + 3, y - 10, 3, 9, P.wallShade)
  for (let row = 0; row < 8; row += 1) {
    paint(x - row - 2, y - 18 + row, 2 * row + 4, 2, P.ink)
  }
  for (let row = 0; row < 7; row += 1) {
    paint(x - row - 1, y - 17 + row, 2 * row + 2, 1, base)
    paint(x - row - 1, y - 17 + row, 2, 1, light)
  }
  paint(x - 7, y - 10, 14, 1, dark)
  paint(x - 1, y - 6, 3, 5, P.ink)
  paint(x - 5, y - 7, 3, 3, P.window)
}

/** A castle around the middle of its lower edge: larger, with battlements and a flag. */
export function drawCastle(paint: Paint, x: number, y: number, team: Team) {
  const { base, light, dark } = TEAM_TONES[team]
  paint(x - 11, y - 15, 22, 15, P.ink)
  paint(x - 10, y - 14, 20, 13, base)
  paint(x + 5, y - 14, 5, 13, dark)
  paint(x - 10, y - 14, 2, 13, light)
  for (const left of [-11, -3, 5]) {
    paint(x + left, y - 18, 6, 4, P.ink)
    paint(x + left + 1, y - 17, 4, 4, base)
  }
  paint(x - 1, y - 25, 2, 9, P.ink)
  paint(x + 1, y - 25, 7, 5, P.ink)
  paint(x + 1, y - 24, 6, 3, P.hot)
  paint(x - 3, y - 8, 6, 8, P.ink)
  paint(x - 2, y - 7, 4, 7, P.window)
  paint(x - 8, y - 10, 2, 4, P.ink)
  paint(x + 6, y - 10, 2, 4, P.ink)
}

/** A resource as a card for stocks and prices. */
export const RESOURCE_ARTS: Record<IslandResource, Art> = {
  WOOD: resourceArt('WOOD'),
  CLAY: resourceArt('CLAY'),
  GRAIN: resourceArt('GRAIN'),
  STONE: resourceArt('STONE'),
}

function resourceArt(resource: IslandResource): Art {
  return {
    width: 18,
    height: 18,
    draw: (paint) => {
      paint(-8, -18, 16, 18, P.ink)
      paint(-9, -17, 18, 16, P.ink)
      paint(-8, -17, 16, 16, FIELD_TONES[resource].base)
      MOTIFS[resource](paint, 0, -3)
    },
  }
}

export const DIE_ARTS: Record<number, Art> = Object.fromEntries(
  [1, 2, 3, 4, 5, 6].map((number) => [
    number,
    {
      width: DIE_SIZE,
      height: DIE_SIZE,
      draw: (paint: Paint) => drawDie(paint, -DIE_SIZE / 2, -DIE_SIZE, number),
    },
  ]),
)

/** What a team builds, for its buttons. */
export const BUILDING_ARTS: Record<Team, Record<IslandBuilding, Art>> = {
  RED: buildingArts('RED'),
  BLUE: buildingArts('BLUE'),
}

function buildingArts(team: Team): Record<IslandBuilding, Art> {
  return {
    ROAD: {
      width: 26,
      height: 26,
      draw: (paint) => drawRoad(paint, { x: -15, y: -5 }, { x: 15, y: -21 }, team),
    },
    VILLAGE: { width: 26, height: 26, draw: (paint) => drawVillage(paint, 0, -3, team) },
    CASTLE: { width: 26, height: 26, draw: (paint) => drawCastle(paint, 0, 0, team) },
  }
}
