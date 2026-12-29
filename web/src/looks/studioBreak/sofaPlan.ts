import type { RoomView } from '@/generated/messages'
import { numberedLine } from './breakSentences'
import { SENTENCE_MILLIS, WALK_MILLIS, WAY_BACK_MILLIS, type BreakPause } from './breakTimeline'
import { CLOSE_UP_MILLIS, TO_THE_GUEST_MILLIS, numberAt } from './interview'
import { CAMERA_MOVE_SECONDS } from '@/looks/studioRoom/studioRoom'

/** What the camera shows: the desks of the game, both sofas, or one guest from close by. */
export type SofaShot = { name: 'game' | 'sofas' } | { name: 'guest'; guest: string }

type Move<Place> = {
  from: Place
  to: Place
  /** When the move began, in milliseconds of the server. */
  startedAt: number
  millis: number
}

export type HostWalk = Move<string>

/**
 * What the 3D sofa corner (issue 427) needs to know. It holds beginnings and lengths instead of
 * places, so that it changes only a few times a minute and Godot moves everyone smoothly between.
 */
export type SofaPlan = {
  /** How far everyone is on the way from the desks (0) to the sofas (1); even between two entries. */
  way: { at: number; share: number }[]
  /** The guests beside whom the host stands; null is the place in the middle. */
  host: Move<string | null>
  shot: Move<SofaShot>
  waving: string | null
}

const SOFAS: SofaShot = { name: 'sofas' }
const GAME: SofaShot = { name: 'game' }
const CAMERA_MOVE_MILLIS = CAMERA_MOVE_SECONDS * 1000

/** The plan of a break, in the same order and with the same times as in the flat looks. */
export function sofaPlanOfTheBreak(room: RoomView, pause: BreakPause, serverNow: number): SofaPlan {
  const number = numberAt(pause, serverNow)
  const startedAt = pause.since + number * SENTENCE_MILLIS
  return {
    way: wayOf(pause),
    host: {
      from: askedIn(room, pause, number - 1),
      to: askedIn(room, pause, number),
      startedAt,
      millis: TO_THE_GUEST_MILLIS,
    },
    shot: shotIn(room, pause, serverNow),
    waving: null,
  }
}

/** After the greeting: everyone gets up and walks to the desks, the host from `lastGuest`. */
export function sofaPlanToTheDesks(lastGuest: string, leftAt: number): SofaPlan {
  return {
    way: [
      { at: leftAt, share: 1 },
      { at: leftAt + WAY_BACK_MILLIS, share: 0 },
    ],
    host: { from: lastGuest, to: lastGuest, startedAt: leftAt, millis: 0 },
    shot: { from: SOFAS, to: GAME, startedAt: leftAt, millis: CAMERA_MOVE_MILLIS },
    waving: null,
  }
}

/** The greeting: everyone sits, and the host walks from the guest before to the one greeted now. */
export function sofaPlanOfTheGreeting(host: HostWalk, waving: boolean): SofaPlan {
  return {
    way: [],
    host,
    shot: { from: SOFAS, to: SOFAS, startedAt: 0, millis: 0 },
    waving: waving ? host.to : null,
  }
}

function askedIn(room: RoomView, pause: BreakPause, number: number) {
  return number < 0 ? null : (numberedLine(room, pause, number).to ?? null)
}

function wayOf({ since, endsAt }: BreakPause) {
  const there = { at: since + WALK_MILLIS, share: 1 }
  if (endsAt === null) return [{ at: since, share: 0 }, there]
  const turned = endsAt - WAY_BACK_MILLIS
  const share = Math.min(1, Math.max(0, (turned - since) / WALK_MILLIS))
  return [
    { at: since, share: 0 },
    ...(share === 1 ? [there] : []),
    { at: turned, share },
    // Whoever turns around halfway is back sooner.
    { at: turned + share * WAY_BACK_MILLIS, share: 0 },
  ]
}

function shotIn(room: RoomView, pause: BreakPause, serverNow: number): Move<SofaShot> {
  const turned = pause.endsAt === null ? Infinity : pause.endsAt - WAY_BACK_MILLIS
  if (serverNow >= turned) {
    return {
      from: beforeTheEnd(room, pause, turned).to,
      to: GAME,
      startedAt: turned,
      millis: CAMERA_MOVE_MILLIS,
    }
  }
  return beforeTheEnd(room, pause, serverNow)
}

function beforeTheEnd(room: RoomView, pause: BreakPause, now: number): Move<SofaShot> {
  const number = numberAt(pause, now)
  const startedAt = pause.since + number * SENTENCE_MILLIS
  const guest = askedIn(room, pause, number)
  if (guest !== null) {
    const close: SofaShot = { name: 'guest', guest }
    return now < startedAt + CLOSE_UP_MILLIS
      ? { from: SOFAS, to: close, startedAt, millis: TO_THE_GUEST_MILLIS }
      : {
          from: close,
          to: SOFAS,
          startedAt: startedAt + CLOSE_UP_MILLIS,
          millis: TO_THE_GUEST_MILLIS,
        }
  }
  return { from: GAME, to: SOFAS, startedAt: pause.since, millis: CAMERA_MOVE_MILLIS }
}
