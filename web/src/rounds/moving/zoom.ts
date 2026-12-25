/** Below this width in CSS pixels a window belongs to a phone or stands beside others. */
const WIDE = 900
const USUAL_RATIO = 16 / 9

type Size = { width: number; height: number }

/**
 * How large a window onto a world shows a pixel of it. A window that is wider than usual (issue 344)
 * shows more of the world to the sides and not everything larger, but never more than there is.
 *
 * @param window its size in real pixels of the screen
 * @param seenWidth so much of the world a window of this width in CSS pixels shows from side to side
 * @param worldWidth how wide the world is that can be shown
 */
export function windowZoom(
  { width, height }: Size,
  density: number,
  seenWidth: (width: number) => number,
  worldWidth: number,
) {
  if (width / density < WIDE) {
    return Math.max(1, Math.round(width / seenWidth(width / density)))
  }
  const usual = Math.min(width, height * USUAL_RATIO)
  const wanted = Math.max(1, Math.round(usual / seenWidth(WIDE)))
  return width > usual ? Math.max(wanted, width / worldWidth) : wanted
}
