import type { StackingTowerRulesView } from '@/generated/messages'

/** Units a second over a tower of this height. */
export function speedOf(height: number, rules: StackingTowerRulesView) {
  return Math.min(rules.baseSpeed + rules.speedPerBrick * height, rules.topSpeed)
}

/**
 * Where a swinging brick's left edge stands after a duration, unrounded for smooth drawing. The
 * server rounds the same formula (`Swing.java`); the shared cases keep both in step.
 */
export function swingAt(
  durationMillis: number,
  width: number,
  height: number,
  number: number,
  rules: StackingTowerRulesView,
) {
  const room = rules.field - width
  if (room <= 0) {
    return 0
  }
  const travelled = (speedOf(height, rules) * durationMillis) / 1000
  const q = travelled % (2 * room)
  const x = q <= room ? q : 2 * room - q
  return number % 2 === 0 ? room - x : x
}

/** The place that counts on the server: halves round up. */
export function positionAt(
  durationMillis: number,
  width: number,
  height: number,
  number: number,
  rules: StackingTowerRulesView,
) {
  return Math.floor(swingAt(durationMillis, width, height, number, rules) + 0.5)
}
