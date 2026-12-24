// The scale runs from 0 at the left end to 100 at the right one. How far from the target each zone
// reaches must match Dial.java on the server.
export const FIRST = 0
export const LAST = 100
export const BULLSEYE = 4
export const NEAR = 8
export const EDGE = 12

export type Zone = 'bullseye' | 'near' | 'edge'

export function zoneAt(target: number, position: number): Zone | null {
  // Positions are whole numbers, so each one owns half a step to both sides.
  const distance = Math.abs(target - position)
  if (distance <= BULLSEYE + 0.5) return 'bullseye'
  if (distance <= NEAR + 0.5) return 'near'
  return distance <= EDGE + 0.5 ? 'edge' : null
}

export function clampToDial(position: number) {
  return Math.min(LAST, Math.max(FIRST, Math.round(position)))
}

/** The average of the pointers, halves rounded up like on the server. */
export function middleOf(positions: number[]) {
  return positions.length === 0
    ? null
    : Math.round(positions.reduce((sum, position) => sum + position, 0) / positions.length)
}
