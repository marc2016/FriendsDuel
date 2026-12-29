import type { CSSProperties } from 'react'

/** A place in the picture as shares of its width and height, from the upper left corner. */
export type Place = [left: number, top: number]

/** Where Godot shows the guests on the sofas and the head of the host (issue 427). */
export type SofaPlaces = { names: Record<string, Place>; host: Place }

const GAP = 0.045
const EDGE = 0.02
const LOWEST_BUBBLE = 0.6

const percent = (share: number) => `${Math.round(share * 1000) / 10}%`

/**
 * The speech bubble beside the head of the host: on the side away from the guest whom the host talks
 * to, else where there is more room.
 */
export function bubbleBesideTheHost({ names, host }: SofaPlaces, guest?: string): CSSProperties {
  const [left, top] = host
  const guestAt = guest === undefined ? undefined : names[guest]?.[0]
  const toTheRight = guestAt === undefined ? left < 0.5 : guestAt < left
  const room = toTheRight ? 1 - left - GAP - EDGE : left - GAP - EDGE
  return {
    ...(toTheRight
      ? { left: percent(left + GAP), right: 'auto' }
      : { left: 'auto', right: percent(1 - left + GAP) }),
    top: percent(Math.min(LOWEST_BUBBLE, Math.max(0.2, top))),
    maxWidth: percent(Math.min(0.44, room)),
  }
}

/** How much width a name may take, so that neighbours do not touch. */
export function widthOfNames(names: Place[]) {
  const lefts = names.map(([left]) => left).sort((a, b) => a - b)
  const gaps = lefts.slice(1).map((left, i) => left - lefts[i])
  return Math.min(0.16, ...gaps)
}
