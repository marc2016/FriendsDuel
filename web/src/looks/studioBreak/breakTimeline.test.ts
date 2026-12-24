import type { MatchView, PauseView } from '@/generated/messages'
import { SHOTS } from '@/looks/studioRoom/studioRoom'
import {
  SENTENCE_MILLIS,
  WALK_MILLIS,
  WAY_BACK_MILLIS,
  breakCamera,
  breakIn,
  sentenceNumber,
  walkersOf,
  wayToTheSofas,
} from './breakTimeline'

const SINCE = 1_000_000
const lasting = { since: SINCE, endsAt: null }

const matchWith = (pause: Partial<PauseView> | null, lead: object | null = null) =>
  ({ pause, lead }) as MatchView

describe('the break', () => {
  it('is a pause that is no scene of the show itself', () => {
    expect(breakIn(matchWith({ since: SINCE, intro: false, standings: false }))).toBeDefined()
    expect(breakIn(matchWith(null))).toBeUndefined()
    expect(breakIn(matchWith({ intro: true }))).toBeUndefined()
    expect(breakIn(matchWith({ standings: true }))).toBeUndefined()
    expect(breakIn(matchWith({ intro: false, standings: false }, {}))).toBeUndefined()
  })
})

describe('the way to the sofas', () => {
  it('begins at the game and ends on the sofa, where everyone stays', () => {
    expect(wayToTheSofas(lasting, SINCE)).toBe(0)
    expect(wayToTheSofas(lasting, SINCE + WALK_MILLIS / 2)).toBe(0.5)
    expect(wayToTheSofas(lasting, SINCE + WALK_MILLIS)).toBe(1)
    expect(wayToTheSofas(lasting, SINCE + 600_000)).toBe(1)
  })

  it('leads back to the game by the end of the break', () => {
    const endsAt = SINCE + 60_000
    expect(wayToTheSofas({ since: SINCE, endsAt }, endsAt - WAY_BACK_MILLIS)).toBe(1)
    expect(wayToTheSofas({ since: SINCE, endsAt }, endsAt)).toBe(0)
  })

  it('turns around where everyone is when the break ends while they still walk', () => {
    const turned = SINCE + WALK_MILLIS / 2
    const pause = { since: SINCE, endsAt: turned + WAY_BACK_MILLIS }
    expect(wayToTheSofas(pause, turned)).toBe(0.5)
    expect(wayToTheSofas(pause, turned + 1)).toBeLessThan(0.5)
    expect(wayToTheSofas(pause, pause.endsAt)).toBe(0)
  })

  it('takes every figure to its own seat', () => {
    const seats = walkersOf('red', 3, 1)
    expect(new Set(seats.map(({ x }) => x)).size).toBe(3)
    walkersOf('red', 3, 0).forEach(({ x }, place) => expect(x).toBeGreaterThan(seats[place].x))
  })
})

describe('the camera in the break', () => {
  it('moves from the game to the sofas and back', () => {
    const endsAt = SINCE + 60_000
    const pause = { since: SINCE, endsAt }
    expect(breakCamera(pause, SHOTS, SINCE)).toEqual(SHOTS.game)
    expect(breakCamera(pause, SHOTS, SINCE + 10_000)).toEqual(SHOTS.talk)
    expect(breakCamera(pause, SHOTS, endsAt)).toEqual(SHOTS.game)
  })
})

describe('the sentences of the host', () => {
  it('change after a while', () => {
    expect(sentenceNumber(lasting, SINCE - 50)).toBe(0)
    expect(sentenceNumber(lasting, SINCE + SENTENCE_MILLIS - 1)).toBe(0)
    expect(sentenceNumber(lasting, SINCE + SENTENCE_MILLIS)).toBe(1)
  })
})
