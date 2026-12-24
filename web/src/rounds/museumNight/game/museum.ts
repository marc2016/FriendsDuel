import type { MuseumCamera } from '@/generated/messages'
import type { Block, Point, WorldMap } from '@/rounds/moving/worldMap'
import museum from './museum.json'

/** The building; the server has the same file. */
export const MUSEUM = museum

export const FLOOR: WorldMap = {
  width: museum.width,
  height: museum.height,
  start: museum.exits[0],
  edge: museum.edge,
  props: [],
  blocks: [...museum.walls, ...museum.exhibits.map(({ block }) => block)],
}

/** What no light goes through. */
export const OPAQUE: Block[] = [
  ...museum.walls,
  ...museum.exhibits.filter(({ high }) => high).map(({ block }) => block),
]

// Same values as on the server, see MuseumNightRules.java.
export const PICTURE_REACH = 30
export const PACE_OF_A_GUARD = 0.62
export const paceOfASneaker = (carries: number) => 0.7 - carries * 0.12

/** The room a camera hangs in. */
export function roomOf({ number }: MuseumCamera) {
  const { x, y } = museum.cameras[number]
  return museum.rooms.find(
    (room) => x >= room.x && x < room.x + room.width && y >= room.y && y < room.y + room.height,
  )!
}

export function middleOf({ x, y, width, height }: Block): Point {
  return { x: x + width / 2, y: y + height / 2 }
}
