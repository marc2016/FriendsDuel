import type { CSSProperties } from 'react'

/** A place in the picture as shares of its width and height, from the upper left corner. */
export type Place = [left: number, top: number]

/** Where Godot shows the guests on the sofas and the head of the host (issue 427). */
export type SofaPlaces = { names: Record<string, Place>; host: Place }

// Between the middle of the head of the host and the bubble, close to a guest.
const GAP = 0.1
const EDGE = 0.02
const LEAST_ROOM = 0.22
const BELOW_THE_SCORES = 0.28
const WIDEST = 0.4

const percent = (share: number) => `${Math.round(share * 1000) / 10}%`

/**
 * The speech bubble with everyone in the picture: above the heads, over the host. In the break the
 * scores have both sides, so it stays in the middle.
 */
export function bubbleAboveTheHost({ host }: SofaPlaces, betweenTheScores = false): CSSProperties {
  const [left, top] = host
  const furthest = WIDEST / 2 + EDGE
  const middle = betweenTheScores ? 0.5 : Math.min(1 - furthest, Math.max(furthest, left))
  return {
    left: percent(middle),
    right: 'auto',
    top: 'auto',
    bottom: percent(1 - top),
    width: 'max-content',
    maxWidth: percent(WIDEST),
    translate: '-50% 0',
  }
}

/** The speech bubble close to a guest: beside the head of the host, away from the guest. */
export function bubbleBesideTheHost({ names, host }: SofaPlaces, guest: string): CSSProperties {
  const [left, top] = host
  const roomOnTheRight = 1 - left - GAP - EDGE
  const roomOnTheLeft = left - GAP - EDGE
  const awayFromTheGuest = (names[guest]?.[0] ?? 1) < left
  const enough = (awayFromTheGuest ? roomOnTheRight : roomOnTheLeft) >= LEAST_ROOM
  const toTheRight = awayFromTheGuest === enough
  return {
    ...(toTheRight
      ? { left: percent(left + GAP), right: 'auto' }
      : { left: 'auto', right: percent(1 - left + GAP) }),
    top: percent(Math.max(BELOW_THE_SCORES, top)),
    maxWidth: percent(Math.min(WIDEST, toTheRight ? roomOnTheRight : roomOnTheLeft)),
  }
}

/** How much width a name may take, so that neighbours do not touch. */
export function widthOfNames(names: Place[]) {
  const lefts = names.map(([left]) => left).sort((a, b) => a - b)
  const gaps = lefts.slice(1).map((left, i) => left - lefts[i])
  return Math.min(0.16, ...gaps)
}
