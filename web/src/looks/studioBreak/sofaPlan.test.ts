import type { PauseView, RoomView } from '@/generated/messages'
import { BOTH_SOFAS } from './BreakPicture'
import { numberedLine } from './breakSentences'
import {
  SENTENCE_MILLIS,
  WALK_MILLIS,
  WAY_BACK_MILLIS,
  wayToTheSofas,
  type BreakPause,
} from './breakTimeline'
import { CLOSE_UP_MILLIS, closeUpIn } from './interview'
import {
  sofaPlanOfTheBreak,
  sofaPlanOfTheGreeting,
  sofaPlanToTheDesks,
  type SofaPlan,
} from './sofaPlan'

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
const pause: BreakPause = { since: 6_000_000, missingTeams: [], endsAt: null }
const at = (number: number, millis = 0) => pause.since + number * SENTENCE_MILLIS + millis
const askedIn = (number: number) => numberedLine(room, pause, number).to!

// The same rule as CornerTiming.share_at in Godot.
function shareAt(way: SofaPlan['way'], now: number) {
  if (now <= way[0].at) return way[0].share
  for (let i = 1; i < way.length; i++) {
    const [before, after] = [way[i - 1], way[i]]
    if (now < after.at) {
      const share = (now - before.at) / (after.at - before.at)
      return before.share + (after.share - before.share) * share
    }
  }
  return way.at(-1)!.share
}

describe('the plan of the 3D sofa corner', () => {
  it.each([
    ['is still open', null],
    ['ends after a while', at(3)],
    ['ends while everyone is still on the way', pause.since + 2_000 + WAY_BACK_MILLIS],
    ['ends right away', pause.since + WAY_BACK_MILLIS],
  ])('walks as in the flat looks when the break %s', (_, endsAt) => {
    const times = { ...pause, endsAt }
    const { way } = sofaPlanOfTheBreak(room, times, pause.since)
    const last = (endsAt ?? pause.since + WALK_MILLIS) + 500
    // The server sets the end just when the way back begins; nobody asks for the time before it.
    const first = endsAt === null ? pause.since : endsAt - WAY_BACK_MILLIS
    for (let now = first; now <= last; now += 125) {
      expect(shareAt(way, now)).toBeCloseTo(wayToTheSofas(times, now), 5)
    }
  })

  it('leads the host from guest to guest', () => {
    expect(sofaPlanOfTheBreak(room, pause, at(1)).host).toMatchObject({ from: null, to: null })
    expect(sofaPlanOfTheBreak(room, pause, at(2, 500)).host).toMatchObject({
      from: null,
      to: askedIn(2),
      startedAt: at(2),
    })
    expect(sofaPlanOfTheBreak(room, pause, at(3)).host).toMatchObject({
      from: askedIn(2),
      to: askedIn(3),
    })
  })

  it('goes close at the same moments as in the flat looks', () => {
    for (let now = pause.since + WALK_MILLIS; now < at(6); now += 500) {
      const { to } = sofaPlanOfTheBreak(room, pause, now).shot
      const guest = closeUpIn(room, pause as PauseView, BOTH_SOFAS, now)?.guest.nickname
      expect(to).toEqual(guest ? { name: 'guest', guest } : { name: 'sofas' })
    }
  })

  it('changes only when something new begins', () => {
    const plans = new Set<string>()
    for (let now = at(2); now < at(3); now += 250) {
      plans.add(JSON.stringify(sofaPlanOfTheBreak(room, pause, now)))
    }
    expect(plans.size).toBe(2)
  })

  it('turns from a close-up straight back to the game', () => {
    const ended = { ...pause, endsAt: at(2, CLOSE_UP_MILLIS - 1_000) + WAY_BACK_MILLIS }
    expect(sofaPlanOfTheBreak(room, ended, ended.endsAt).shot).toMatchObject({
      from: { name: 'guest', guest: askedIn(2) },
      to: { name: 'game' },
      startedAt: ended.endsAt - WAY_BACK_MILLIS,
    })
  })

  it('leads everyone from the greeting to the desks', () => {
    const plan = sofaPlanToTheDesks('Ben', 1_000)
    expect(shareAt(plan.way, 1_000)).toBe(1)
    expect(shareAt(plan.way, 1_000 + WAY_BACK_MILLIS)).toBe(0)
    expect(plan.host.to).toBe('Ben')
    expect(plan.shot.to).toEqual({ name: 'game' })
  })

  it('lets only the greeted guest wave', () => {
    const host = { from: 'Anna', to: 'Ben', startedAt: 0, millis: 800 }
    expect(sofaPlanOfTheGreeting(host, true).waving).toBe('Ben')
    expect(sofaPlanOfTheGreeting(host, false).waving).toBeNull()
  })
})
