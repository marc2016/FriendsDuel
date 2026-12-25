/**
 * A field that is wider on this screen than in the rules (issue 344). Only the places on it move
 * apart from the middle to the sides; figures and everything else keep their shape, and what is
 * reported to the server is a place in the field of the rules.
 */

/**
 * Wider than this, a hit would show too far beside its figure, and the way from the side would look
 * much faster than the one from above.
 */
export const MOST_SPREAD = 1.8
/** The ground is painted anew for each spread, so that it changes only by whole pixels of it. */
const STEPS = 240

type Size = { width: number; height: number }

/** How much wider than in the rules the field is in a picture of this size. */
export function spreadIn({ width, height }: Size, field: Size) {
  const wanted = (width / height || 0) / (field.width / field.height)
  return Math.min(MOST_SPREAD, Math.max(1, Math.floor(wanted * STEPS + 1e-6) / STEPS))
}

/** Where a place from left to right is on the wide field. The middle stays where it is. */
export function spreadOut(x: number, spread: number, { width }: Size) {
  return width / 2 + (x - width / 2) * spread
}

/** The place in the rules for one on the wide field. */
export function drawnTogether(x: number, spread: number, { width }: Size) {
  return width / 2 + (x - width / 2) / spread
}
