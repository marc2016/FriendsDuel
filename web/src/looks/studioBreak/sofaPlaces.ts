import type { CSSProperties } from 'react'

/** A place in the picture as shares of its width and height, from the upper left corner. */
export type Place = [left: number, top: number]

/** Where Godot shows the guests on the sofas and the head of the host (issue 427). */
export type SofaPlaces = { names: Record<string, Place>; host: Place }

const GAP = 0.045
// Close to a guest the head of the host is larger.
const CLOSE_GAP = 0.1
const EDGE = 0.02
const LEAST_ROOM = 0.22
const BELOW_THE_SCORES = 0.25

const percent = (share: number) => `${Math.round(share * 1000) / 10}%`

/**
 * The speech bubble of the host, on the side away from the guest whom the host talks to, else where
 * there is more room. With everyone in the picture it hangs above the heads; close to a guest it is
 * beside the head of the host.
 */
export function bubbleBesideTheHost(
  { names, host }: SofaPlaces,
  { guest, closeUp = false }: { guest?: string; closeUp?: boolean } = {},
): CSSProperties {
  const [left, top] = host
  const gap = closeUp ? CLOSE_GAP : GAP
  const roomOnTheRight = 1 - left - gap - EDGE
  const roomOnTheLeft = left - gap - EDGE
  const guestAt = guest === undefined ? undefined : names[guest]?.[0]
  const awayFromTheGuest = guestAt === undefined ? left < 0.5 : guestAt < left
  const enough = (awayFromTheGuest ? roomOnTheRight : roomOnTheLeft) >= LEAST_ROOM
  const toTheRight = awayFromTheGuest === enough
  return {
    ...(toTheRight
      ? { left: percent(left + gap), right: 'auto' }
      : { left: 'auto', right: percent(1 - left + gap) }),
    ...(closeUp
      ? { top: percent(Math.max(BELOW_THE_SCORES, top)) }
      : { top: 'auto', bottom: percent(1 - top) }),
    maxWidth: percent(Math.min(0.44, toTheRight ? roomOnTheRight : roomOnTheLeft)),
  }
}

/** How much width a name may take, so that neighbours do not touch. */
export function widthOfNames(names: Place[]) {
  const lefts = names.map(([left]) => left).sort((a, b) => a - b)
  const gaps = lefts.slice(1).map((left, i) => left - lefts[i])
  return Math.min(0.16, ...gaps)
}
