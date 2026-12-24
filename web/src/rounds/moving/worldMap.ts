import type { WorldEdge } from '@/generated/messages'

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
