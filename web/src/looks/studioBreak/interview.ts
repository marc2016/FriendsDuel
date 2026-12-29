import type { PlayerView, RoomView, Team } from '@/generated/messages'
import { hostBeside, hostOnTheWay } from '@/looks/host/hostWay'
import type { BreakView } from './BreakPicture'
import { numberedLine } from './breakSentences'
import {
  SENTENCE_MILLIS,
  WALK_MILLIS,
  WAY_BACK_MILLIS,
  hostAt,
  sentenceNumber,
  wayToTheSofas,
  type BreakPause,
} from './breakTimeline'

/** How long the camera stays close to a guest; then everyone is in the picture again. */
export const CLOSE_UP_MILLIS = 8_000
/** How long the host walks to the next guest. */
export const TO_THE_GUEST_MILLIS = 2_000

const ZOOM = 1.5

/** The part of the picture that the camera shows: its upper left corner as shares of it. */
export type ShownPart = { left: number; top: number; zoom: number }

export const WHOLE_PICTURE: ShownPart = { left: 0, top: 0, zoom: 1 }

export type CloseUp = {
  guest: Pick<PlayerView, 'nickname'> & { team: Team; teamName: string }
  shown: ShownPart
}

export function zoomTo({ left, top, zoom }: ShownPart) {
  return `scale(${zoom}) translate(${-left * 100}%, ${-top * 100}%)`
}

// The seat beside which the host stands for a line, if it is for a guest in the picture.
function besideTheAsked(room: RoomView, pause: BreakPause, view: BreakView, number: number) {
  const { to } = numberedLine(room, pause, number)
  const beside = to === undefined ? undefined : hostBeside(room.teams, to)
  const { x } = view.shots.talk
  return beside !== undefined && beside > x && beside < x + view.width ? beside : undefined
}

// Once the break ends, the host sets off from where the last line has led.
export function numberAt(pause: BreakPause, serverNow: number) {
  const turned = pause.endsAt === null ? Infinity : pause.endsAt - WAY_BACK_MILLIS
  return sentenceNumber(pause, Math.min(serverNow, turned))
}

/** Where the host stands or is about to stand on the floor, in studio pixels. */
export function hostGoalIn(room: RoomView, pause: BreakPause, view: BreakView, serverNow: number) {
  return besideTheAsked(room, pause, view, numberAt(pause, serverNow)) ?? view.hostGoal
}

/** The host in the break: to the sofas with everyone, from guest to guest, and back at the end. */
export function hostInTheBreak(
  room: RoomView,
  pause: BreakPause,
  view: BreakView,
  serverNow: number,
  still: boolean,
) {
  const goal = hostGoalIn(room, pause, view, serverNow)
  if (still) return { at: hostAt(goal, 1), walking: false }
  const way = wayToTheSofas(pause, serverNow)
  if (way < 1) return { at: hostAt(goal, way), walking: way > 0 }
  const number = numberAt(pause, serverNow)
  if (number === 0) return { at: hostAt(goal, 1), walking: false }
  const { x, walking } = hostOnTheWay(
    besideTheAsked(room, pause, view, number - 1) ?? view.hostGoal,
    goal,
    (pause.since + number * SENTENCE_MILLIS) / 1000,
    serverNow / 1000,
    TO_THE_GUEST_MILLIS / 1000,
  )
  return { at: hostAt(x, 1), walking }
}

/** Whether anybody in the break may be on the way, so that a drawing at rest can wait. */
export function someoneWalks({ since, endsAt }: BreakPause, serverNow: number) {
  if (endsAt !== null) return serverNow <= endsAt
  const passed = serverNow - since
  return passed <= WALK_MILLIS || passed % SENTENCE_MILLIS <= TO_THE_GUEST_MILLIS
}

/** The guest whom the camera is close to, while the host asks someone in the picture. */
export function closeUpIn(
  room: RoomView,
  pause: BreakPause,
  view: BreakView,
  serverNow: number,
): CloseUp | undefined {
  if (pause.endsAt !== null) return undefined
  const number = sentenceNumber(pause, serverNow)
  if (serverNow - pause.since - number * SENTENCE_MILLIS >= CLOSE_UP_MILLIS) return undefined
  const host = besideTheAsked(room, pause, view, number)
  const { to } = numberedLine(room, pause, number)
  const team = room.teams.find(({ players }) => players.some(({ nickname }) => nickname === to))
  if (host === undefined || !team) return undefined
  const { x, y } = view.shots.talk
  const width = view.width / ZOOM
  const left = Math.min(view.width - width, Math.max(0, host - x - width / 2))
  return {
    guest: { nickname: to!, team: team.id, teamName: team.name },
    shown: {
      left: Math.round(left) / view.width,
      top: (view.closeUpTop - y) / view.height,
      zoom: ZOOM,
    },
  }
}
