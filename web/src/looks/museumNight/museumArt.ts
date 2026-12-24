import type { Paint, PropArt } from '@/looks/hideAndSeekWorld/propArt'
import type { Block, Point } from '@/rounds/moving/worldMap'

const INK = '#0b0716'
const TILE = 20
const FACE_HEIGHT = 28

type Room = Block & { name: string }

type Building = {
  width: number
  height: number
  edge: { left: number; top: number; right: number; bottom: number }
  rooms: Room[]
  walls: Block[]
  exits: Point[]
}

const FLOORS = [
  ['#6a3a4a', '#5f3443'],
  ['#3f4a7a', '#394370'],
  ['#3a6a5a', '#346052'],
  ['#4a3f7a', '#433970'],
  ['#7a5a3a', '#6f5134'],
  ['#5a3a6a', '#523460'],
]

/** A wall seen from the front: its top, the side with the pictures and its foot. */
function drawFace(paint: Paint, x: number, bottom: number, width: number, height: number) {
  const top = bottom - height
  paint(x, top, width, height, '#574d86')
  paint(x, top, width, height - 20, '#8a80b0')
  paint(x, top, width, 2, '#c9bff0')
  paint(x, bottom - 2, width, 2, INK)
}

/** The building without anything that can change: floors, walls and the mats of the exits. */
export function drawBuilding(paint: Paint, { width, height, edge, rooms, walls, exits }: Building) {
  for (let y = 0; y < height; y += TILE) {
    for (let x = 0; x < width; x += TILE) {
      const room = (x < width / 3 ? 0 : x < (2 * width) / 3 ? 1 : 2) + (y < height / 2 ? 0 : 3)
      paint(x, y, TILE, TILE, FLOORS[room % rooms.length][(x / TILE + y / TILE) % 2])
    }
  }
  for (const { x } of exits) {
    const y = height - edge.bottom
    paint(x - 26, y - 26, 52, 26, INK)
    paint(x - 24, y - 24, 48, 24, '#1f7a5a')
    paint(x - 24, y - 24, 48, 3, '#3fffb0')
    for (let step = 0; step < 4; step += 1) {
      paint(x - 8 + step * 2, y - 16 + step * 3, 16 - step * 4, 3, '#3fffb0')
    }
  }
  drawFace(paint, 0, edge.top, width, edge.top)
  paint(0, height - edge.bottom, width, edge.bottom, '#8a80b0')
  paint(0, height - edge.bottom, width, 2, INK)
  for (const { x } of exits) {
    paint(x - 26, height - edge.bottom, 52, edge.bottom, '#1f7a5a')
  }
  for (const wall of [...walls].sort((one, other) => one.width - other.width)) {
    if (wall.height === FACE_HEIGHT) {
      drawFace(paint, wall.x, wall.y + wall.height, wall.width, wall.height)
    } else {
      drawEdge(paint, wall.x, wall.y, wall.width, wall.height)
    }
  }
  drawEdge(paint, 0, 0, edge.left, height)
  drawEdge(paint, width - edge.right, 0, edge.right, height)
}

function drawEdge(paint: Paint, x: number, y: number, width: number, height: number) {
  paint(x, y, width, height, INK)
  paint(x + 2, y, width - 4, height - 2, '#8a80b0')
  paint(x + 2, y, 2, height - 2, '#c9bff0')
}

export const FRAME = { width: 28, height: 20 }
/** How high above the foot of the wall a picture hangs. */
export const FRAME_ABOVE_THE_FLOOR = 5

const PICTURES: Record<string, (paint: Paint) => void> = {
  landscape: (paint) => {
    paint(4, 4, 20, 6, '#8accff')
    paint(4, 10, 20, 6, '#2f9a4f')
    paint(18, 5, 4, 4, '#ffd23f')
  },
  sun: (paint) => {
    paint(4, 4, 20, 12, '#ff7a3f')
    paint(10, 6, 8, 8, '#ffd23f')
  },
  portrait: (paint) => {
    paint(4, 4, 20, 12, '#4a2a5a')
    paint(10, 6, 8, 10, '#ecc0a0')
    paint(9, 5, 10, 3, '#5a3a1a')
    paint(12, 9, 1, 2, INK)
    paint(15, 9, 1, 2, INK)
    paint(13, 13, 3, 1, '#c04050')
  },
  cat: (paint) => {
    paint(4, 4, 20, 12, '#3fb0a0')
    paint(9, 8, 10, 8, '#ffa12e')
    paint(9, 6, 2, 2, '#ffa12e')
    paint(17, 6, 2, 2, '#ffa12e')
    paint(11, 10, 2, 2, INK)
    paint(15, 10, 2, 2, INK)
  },
  stripes: (paint) => {
    ;['#ff3b4f', '#ffd23f', '#2f8aff', '#f4f0ff', '#3fdc7a'].forEach((colour, index) =>
      paint(4 + index * 4, 4, 4, 12, colour),
    )
  },
}

export const PICTURE_KINDS = Object.keys(PICTURES)

/** A framed picture from its upper left corner, or the mark it leaves on the wall. */
export function drawFrame(paint: Paint, kind: string | null) {
  if (kind === null) {
    paint(1, 1, 26, 18, '#6d62a0')
    paint(13, 3, 2, 3, INK)
    return
  }
  paint(0, 0, 28, 20, INK)
  paint(1, 1, 26, 18, '#b8862a')
  paint(1, 1, 26, 2, '#ffe48a')
  PICTURES[kind](paint)
}

function pedestal(paint: Paint) {
  paint(-16, -16, 32, 16, INK)
  paint(-14, -14, 28, 12, '#d8d3f0')
  paint(-14, -4, 28, 2, '#8a80a8')
}

function withInk(paint: Paint, parts: [number, number, number, number, string][]) {
  parts.forEach(([x, y, width, height]) => paint(x - 1, y - 1, width + 2, height + 2, INK))
  parts.forEach(([x, y, width, height, colour]) => paint(x, y, width, height, colour))
}

const BONE = '#f4ecd0'

// Every exhibit, drawn around the middle of its lower edge: y runs from minus its height up to 0.
export const EXHIBIT_ART: Record<string, PropArt> = {
  vase: {
    width: 32,
    height: 44,
    draw: (paint) => {
      pedestal(paint)
      withInk(paint, [
        [-4, -42, 8, 5, '#2f8aff'],
        [-7, -36, 14, 19, '#2f8aff'],
      ])
      paint(-7, -30, 14, 3, '#f4f0ff')
      paint(-5, -35, 3, 16, '#8accff')
    },
  },
  globe: {
    width: 32,
    height: 46,
    draw: (paint) => {
      pedestal(paint)
      withInk(paint, [
        [-2, -20, 4, 4, '#b8862a'],
        [-6, -44, 12, 24, '#2f8aff'],
        [-10, -40, 20, 16, '#2f8aff'],
      ])
      paint(-7, -40, 8, 7, '#3fdc7a')
      paint(-3, -34, 6, 8, '#3fdc7a')
      paint(5, -35, 4, 6, '#3fdc7a')
    },
  },
  armour: {
    width: 32,
    height: 58,
    draw: (paint) => {
      pedestal(paint)
      withInk(paint, [
        [-2, -57, 4, 6, '#ff3b4f'],
        [-6, -51, 12, 11, '#c9bff0'],
        [-8, -39, 16, 13, '#a8a2c8'],
        [-12, -39, 4, 11, '#c9bff0'],
        [8, -39, 4, 11, '#c9bff0'],
        [-6, -26, 5, 10, '#c9bff0'],
        [1, -26, 5, 10, '#c9bff0'],
      ])
      paint(-4, -47, 8, 2, INK)
      paint(-1, -38, 2, 11, '#f4f0ff')
    },
  },
  bench: {
    width: 44,
    height: 14,
    draw: (paint) => {
      paint(-22, -14, 44, 11, INK)
      paint(-20, -12, 40, 8, '#8a3a4a')
      paint(-20, -12, 40, 3, '#c0607a')
      paint(-19, -3, 5, 3, INK)
      paint(14, -3, 5, 3, INK)
    },
  },
  dinosaur: {
    width: 116,
    height: 74,
    draw: (paint) => {
      paint(-50, -6, 100, 6, INK)
      paint(-48, -5, 96, 3, '#8a80a8')
      withInk(paint, [
        [-56, -36, 14, 3, BONE],
        [-44, -40, 20, 4, BONE],
        [-28, -44, 56, 6, BONE],
        [22, -66, 6, 26, BONE],
        [22, -72, 28, 11, BONE],
        [40, -60, 10, 3, BONE],
        [-16, -38, 5, 32, BONE],
        [12, -38, 5, 32, BONE],
        [-6, -38, 3, 14, BONE],
        [0, -38, 3, 14, BONE],
        [6, -38, 3, 14, BONE],
      ])
      paint(34, -69, 4, 4, INK)
      for (let tooth = 0; tooth < 3; tooth += 1) {
        paint(40 + tooth * 4, -62, 2, 2, INK)
      }
    },
  },
  crown: {
    width: 32,
    height: 36,
    draw: (paint) => {
      pedestal(paint)
      withInk(paint, [
        [-9, -24, 18, 7, '#ffd23f'],
        [-9, -31, 4, 8, '#ffd23f'],
        [-2, -34, 4, 11, '#ffd23f'],
        [5, -31, 4, 8, '#ffd23f'],
      ])
      paint(-2, -22, 4, 3, '#ff3b4f')
    },
  },
}

/** The case of a camera; its eye is a picture of its own that goes round. */
export function drawCamera(paint: Paint, chosen: boolean) {
  paint(0, 0, 14, 12, INK)
  paint(1, 1, 12, 10, chosen ? '#ffd23f' : '#d8d3f0')
  paint(1, 9, 12, 2, chosen ? '#b8862a' : '#8a80a8')
}

export function drawCameraEye(paint: Paint, on: boolean) {
  paint(0, 0, 7, 7, INK)
  paint(1, 1, 5, 5, on ? '#ff3b4f' : '#5a5070')
}

/** The mask of a sneaker, on the picture of a walker. */
export function drawMask(paint: Paint) {
  paint(7, 11, 18, 5, INK)
  paint(10, 12, 4, 3, '#ffffff')
  paint(18, 12, 4, 3, '#ffffff')
}
