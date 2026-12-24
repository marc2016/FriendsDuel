import type { WorldMap } from '@/rounds/hideAndSeek/world/worldMap'
import type { Paint } from './propArt'

const TILE = 20
const FENCE_POST = 16

const FOREST = ['#245a3c', '#205236']
const VILLAGE = ['#3a7048', '#346640']
const FAIR = ['#6a5a4a', '#62523f']
const FARM = ['#7a7038', '#706630']
const MEADOW = ['#2c6a44', '#276040']

function tilesAt(column: number, row: number) {
  if (row < 18) {
    return column < 25 ? FOREST : column > 49 ? FAIR : VILLAGE
  }
  if (column < 25 && row < 42) {
    return FARM
  }
  return column > 49 && row > 38 ? FOREST : MEADOW
}

/** The ground of the world: the areas, the paths, the pond and the fence around it all. */
export function drawGround(paint: Paint, map: WorldMap) {
  for (let row = 0; row * TILE < map.height; row += 1) {
    for (let column = 0; column * TILE < map.width; column += 1) {
      const colour = tilesAt(column, row)[(column + row) % 2]
      paint(column * TILE, row * TILE, TILE, TILE, colour)
    }
  }
  drawGrass(paint, map)
  drawPaths(paint, map)
  drawPond(paint)
  for (let x = 0; x < map.width; x += FENCE_POST) {
    for (const y of [2, map.height - 26]) {
      paint(x, y, 12, 24, '#0b0716')
      paint(x + 2, y + 2, 8, 20, '#a8794a')
      paint(x + 2, y + 2, 8, 2, '#d0a068')
    }
  }
}

function drawGrass(paint: Paint, map: WorldMap) {
  let seed = 9
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 900; i += 1) {
    const x = Math.round(next() * map.width)
    const y = Math.round(next() * map.height)
    paint(x, y, 2, 4, 'rgba(130, 210, 140, 0.28)')
    paint(x + 4, y + 1, 2, 3, 'rgba(130, 210, 140, 0.28)')
  }
}

function drawPaths(paint: Paint, map: WorldMap) {
  for (let x = 0; x < map.width; x += 8) {
    const y = 400 + Math.round(Math.sin(x / 110) * 5) * 4
    paint(x, y, 8, 40, '#a08a66')
    paint(x, y, 8, 2, '#c0a880')
    paint(x, y + 38, 8, 2, '#7a6848')
    if (x % 40 === 0) {
      paint(x + 2, y + 14, 5, 3, '#c0a880')
    }
  }
  for (const middle of [470, 950]) {
    for (let y = 0; y < map.height; y += 8) {
      const x = middle + Math.round(Math.sin(y / 90 + middle) * 4) * 4
      paint(x, y, 40, 8, '#a08a66')
      if (y % 40 === 0) {
        paint(x + 22, y + 3, 5, 3, '#c0a880')
      }
    }
  }
  paint(724, 190, 32, 210, '#a08a66')
  paint(560, 184, 340, 24, '#a08a66')
}

function drawPond(paint: Paint) {
  const oval = (radiusX: number, radiusY: number, colour: string) => {
    for (let y = -radiusY; y < radiusY; y += 4) {
      const half = Math.round((radiusX * Math.sqrt(1 - ((y + 2) / radiusY) ** 2)) / 4) * 4
      paint(710 - half, 860 + y, half * 2, 4, colour)
    }
  }
  oval(136, 84, '#155070')
  oval(128, 76, '#2f8ac0')
  for (const [x, y] of [
    [640, 830],
    [744, 870],
    [680, 900],
    [760, 820],
  ]) {
    paint(x, y, 24, 2, '#a8e0ff')
  }
  for (let plank = 0; plank < 9; plank += 1) {
    paint(696, 780 + plank * 10, 26, 7, '#a8794a')
    paint(696, 787 + plank * 10, 26, 3, '#7a4a2a')
  }
}
