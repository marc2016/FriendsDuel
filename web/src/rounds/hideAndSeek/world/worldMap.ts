import type { WorldEdge } from '@/generated/messages'
import type { WorldMap } from '@/rounds/moving/worldMap'
import world from './world.json'

/** The same file as on the server; what stands elsewhere in every half comes with the view. */
export const WORLD: WorldMap = world

/** The part of the world that is open, with the fence around it. */
export function openPart({ left, top, right, bottom }: WorldEdge) {
  const fence = { left: 16, top: 34, right: 16, bottom: 28 }
  const x = left - fence.left
  const y = top - fence.top
  return {
    x,
    y,
    width: WORLD.width - right + fence.right - x,
    height: WORLD.height - bottom + fence.bottom - y,
  }
}
