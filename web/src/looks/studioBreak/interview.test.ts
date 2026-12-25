import type { PauseView, RoomView } from '@/generated/messages'
import { hostBeside } from '@/looks/host/hostWay'
import { BOTH_SOFAS, ownSofa } from './BreakPicture'
import { numberedLine } from './breakSentences'
import { SENTENCE_MILLIS, WAY_BACK_MILLIS, hostAt } from './breakTimeline'
import {
  CLOSE_UP_MILLIS,
  TO_THE_GUEST_MILLIS,
  closeUpIn,
  hostInTheBreak,
  someoneWalks,
  zoomTo,
} from './interview'

const player = (nickname: string) => ({ nickname, connected: true })
const room = {
  teams: [
    { id: 'RED', name: 'Rot', players: [player('Anna'), player('Ben')] },
    { id: 'BLUE', name: 'Blau', players: [player('Carla'), player('Dennis')] },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 50 },
      { team: 'BLUE', name: 'Blau', points: 40 },
    ],
  },
} as unknown as RoomView
const pause = { since: 6_000_000, missingTeams: [], endsAt: null } as unknown as PauseView
const at = (number: number, millis = 0) => pause.since + number * SENTENCE_MILLIS + millis
const askedIn = (number: number) => numberedLine(room, pause, number).to!
const closeUpAt = (serverNow: number, view = BOTH_SOFAS) => closeUpIn(room, pause, view, serverNow)
const hostFor = (serverNow: number, changes: Partial<PauseView> = {}, still = false) =>
  hostInTheBreak(room, { ...pause, ...changes }, BOTH_SOFAS, serverNow, still)

describe('the interview in the break', () => {
  it('shows everyone while the host talks to all', () => {
    expect(closeUpAt(at(0, 5_000))).toBeUndefined()
    expect(closeUpAt(at(1))).toBeUndefined()
  })

  it('goes close to the guest whom the host asks and then shows everyone again', () => {
    const close = closeUpAt(at(2))!
    expect(close.guest.nickname).toBe(askedIn(2))
    expect(close.shown.zoom).toBeGreaterThan(1)
    expect(closeUpAt(at(2, CLOSE_UP_MILLIS - 1))).toEqual(close)
    expect(closeUpAt(at(2, CLOSE_UP_MILLIS))).toBeUndefined()
  })

  it.each([2, 3, 4, 5])('keeps guest and host of line %i inside the picture', (number) => {
    const { shown } = closeUpAt(at(number))!
    const { x } = BOTH_SOFAS.shots.talk
    const host = (hostBeside(room.teams, askedIn(number))! - x) / BOTH_SOFAS.width
    expect(shown.left).toBeGreaterThanOrEqual(0)
    expect(shown.left + 1 / shown.zoom).toBeLessThanOrEqual(1.0001)
    expect(shown.top + 1 / shown.zoom).toBeLessThanOrEqual(1)
    expect(host).toBeGreaterThan(shown.left)
    expect(host).toBeLessThan(shown.left + 1 / shown.zoom)
  })

  it('stays with the whole sofa on a phone while the host asks the other team', () => {
    const shown = [2, 3, 4, 5].map((number) => closeUpAt(at(number), ownSofa('RED')))
    expect(shown.filter(Boolean).map((close) => close!.guest.team)).toEqual(['RED', 'RED'])
  })

  it('ends with the break', () => {
    expect(
      closeUpIn(room, { ...pause, endsAt: at(2, 1_000) + WAY_BACK_MILLIS }, BOTH_SOFAS, at(2)),
    ).toBeUndefined()
  })

  it('writes the part that is shown as a transform', () => {
    expect(zoomTo({ left: 0.25, top: 0.1, zoom: 2 })).toBe('scale(2) translate(-25%, -10%)')
  })
})

describe('the host in the break', () => {
  it('walks to the guest and stays there', () => {
    const goal = hostBeside(room.teams, askedIn(2))!
    expect(hostFor(at(2)).at.x).toBe(BOTH_SOFAS.hostGoal)
    expect(hostFor(at(2, TO_THE_GUEST_MILLIS / 2)).walking).toBe(true)
    expect(hostFor(at(2, TO_THE_GUEST_MILLIS))).toEqual({ at: hostAt(goal, 1), walking: false })
    expect(hostFor(at(3)).at.x).toBe(goal)
  })

  it('sets off from the last guest once the break ends', () => {
    const goal = hostBeside(room.teams, askedIn(2))!
    const turned = at(2, 5_000)
    const ending = { endsAt: turned + WAY_BACK_MILLIS }
    expect(hostFor(turned, ending).at.x).toBe(goal)
    expect(hostFor(turned + WAY_BACK_MILLIS / 2, ending)).toMatchObject({ walking: true })
    expect(hostFor(turned + WAY_BACK_MILLIS, ending).at).toEqual(hostAt(goal, 0))
  })

  it('stands beside the guest at once without movement', () => {
    const goal = hostBeside(room.teams, askedIn(2))!
    expect(hostFor(at(2), {}, true)).toEqual({ at: hostAt(goal, 1), walking: false })
  })

  it('tells when nobody walks', () => {
    expect(someoneWalks(pause, at(0, 1_000))).toBe(true)
    expect(someoneWalks(pause, at(0, 6_000))).toBe(false)
    expect(someoneWalks(pause, at(1, 1_000))).toBe(true)
    expect(someoneWalks(pause, at(1, 6_000))).toBe(false)
    expect(someoneWalks({ ...pause, endsAt: at(1, 7_000) }, at(1, 6_000))).toBe(true)
  })
})
