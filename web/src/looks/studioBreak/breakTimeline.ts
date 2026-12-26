import type { MatchView, PauseView } from '@/generated/messages'
import { SOFA, cameraAt, seatsOf, type Point } from '@/looks/studioRoom/studioRoom'

/** How long everyone walks from the game to the talk show corner. */
export const WALK_MILLIS = 4_000
// The same length as the server gives the way back (friendsduel.break.way-back).
export const WAY_BACK_MILLIS = 3_000
/** How long the host stays with one sentence. */
export const SENTENCE_MILLIS = 12_000

/** The pause of a break in the talk show corner; other pauses are scenes of the show itself. */
export function breakIn(match: MatchView | null | undefined): PauseView | undefined {
  const pause = match?.pause
  return pause && !pause.intro && !pause.reading && !pause.standings && !match.lead
    ? pause
    : undefined
}

/** What the picture of a break has to know about its pause. */
export type BreakPause = Pick<PauseView, 'since' | 'endsAt' | 'missingTeams'>

type Times = Pick<PauseView, 'since' | 'endsAt'>

function between0And1(share: number) {
  return Math.min(1, Math.max(0, share))
}

/**
 * How far everyone is on the way to the sofas: 0 at the game, 1 on the sofa. If the break ends while
 * they are still walking, they turn around where they are.
 */
export function wayToTheSofas({ since, endsAt }: Times, serverNow: number) {
  if (endsAt === null) return between0And1((serverNow - since) / WALK_MILLIS)
  const turned = endsAt - WAY_BACK_MILLIS
  const reached = between0And1((turned - since) / WALK_MILLIS)
  return between0And1(reached - Math.max(0, serverNow - turned) / WAY_BACK_MILLIS)
}

/** Where the camera stands during the break: it goes along to the corner and back to the game. */
export function breakCamera(
  { since, endsAt }: Times,
  shots: { talk: Point; game: Point },
  serverNow: number,
): Point {
  const thereAt = (now: number) => cameraAt(shots.game, shots.talk, since / 1000, now / 1000)
  const turned = endsAt === null ? Infinity : endsAt - WAY_BACK_MILLIS
  return serverNow < turned
    ? thereAt(serverNow)
    : cameraAt(thereAt(turned), shots.game, turned / 1000, serverNow / 1000)
}

/** Which sentence of the host is due, counted from 0. */
export function sentenceNumber({ since }: Times, serverNow: number) {
  return Math.max(0, Math.floor((serverNow - since) / SENTENCE_MILLIS))
}

// From the desks of the teams in the game area.
const FIRST_STEP = { red: 372, blue: 494 }
const STEP_DISTANCE = 16
const FLOOR_LINE = 134
const SEAT_LINE = 103
// The last part of the way leads from the floor up to the sofa.
const STEP_UP = 0.9

/** Where the walking figures of a team stand, left to right, each on the way to the own seat. */
export function walkersOf(side: 'red' | 'blue', count: number, way: number): Point[] {
  return seatsOf(count, SOFA[side].left, SOFA[side].width).map((seat, place) => {
    const from = FIRST_STEP[side] + place * STEP_DISTANCE
    const up = Math.max(0, (way - STEP_UP) / (1 - STEP_UP))
    return {
      x: Math.round(from + (seat - from) * way),
      y: Math.round(FLOOR_LINE + (SEAT_LINE - FLOOR_LINE) * up),
    }
  })
}

const HOST_FIRST_STEP = 460

/** Where the host stands, who walks behind everyone and stops at `goal`. */
export function hostAt(goal: number, way: number): Point {
  return { x: Math.round(HOST_FIRST_STEP + (goal - HOST_FIRST_STEP) * way), y: 140 }
}
