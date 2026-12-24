/** Whole turns before the wheel comes to rest, so that it looks like a real spin. */
export const WHOLE_TURNS = 5

/** Angle in degrees, clockwise from the top, at which the middle of a field stands unturned. */
export function middleOfField(index: number, fields: number): number {
  return ((index + 0.5) * 360) / fields
}

/** The rotation at rest: the middle of the landed field under the pointer at the top. */
export function restingRotation(landedIndex: number, fields: number): number {
  return WHOLE_TURNS * 360 - middleOfField(landedIndex, fields)
}

// Fast at first, slowing down to the end like a wheel running out.
function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3
}

/**
 * The rotation of the wheel at a server time, from its fields, the landed field and the times of
 * the spin alone: the same inputs give every device the same rotation at the same moment, and a
 * device that joins in the middle of the spin starts at the right place.
 */
export function rotationAt(
  landedIndex: number,
  fields: number,
  spinsFrom: number,
  landsAt: number,
  serverNow: number,
  reducedMotion = false,
): number {
  const rest = restingRotation(landedIndex, fields)
  if (reducedMotion || landsAt <= spinsFrom) {
    return serverNow >= landsAt ? rest : 0
  }
  const progress = Math.min(1, Math.max(0, (serverNow - spinsFrom) / (landsAt - spinsFrom)))
  return rest * easeOut(progress)
}
