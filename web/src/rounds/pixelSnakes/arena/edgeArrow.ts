import type { Point } from './moves'

export type Box = { left: number; top: number; right: number; bottom: number }

/** Where an arrow stands that points from the middle of the box to a place outside of it. */
export function edgeArrow(box: Box, to: Point): (Point & { angle: number }) | null {
  if (to.x >= box.left && to.x <= box.right && to.y >= box.top && to.y <= box.bottom) {
    return null
  }
  const middle = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }
  const byX = to.x - middle.x
  const byY = to.y - middle.y
  const part = Math.min(
    (box.right - box.left) / 2 / Math.max(Math.abs(byX), 1e-6),
    (box.bottom - box.top) / 2 / Math.max(Math.abs(byY), 1e-6),
  )
  return { x: middle.x + byX * part, y: middle.y + byY * part, angle: Math.atan2(byY, byX) }
}
