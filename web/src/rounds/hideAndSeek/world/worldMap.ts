import type { WorldEdge } from '@/generated/messages'
import world from './world.json'

export type Point = { x: number; y: number }
export type Prop = Point & { kind: string; color?: string }
export type Block = Point & { width: number; height: number }

export type WorldMap = {
  width: number
  height: number
  start: Point
  /** The closed part on each side, which nobody can walk onto. */
  edge: WorldEdge
  props: Prop[]
  blocks: Block[]
}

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
