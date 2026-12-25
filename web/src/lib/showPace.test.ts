import type { MatchView, PauseView } from '@/generated/messages'
import { breakIn } from '@/looks/studioBreak/breakTimeline'
import { roomInRound } from '@/test/roomInRound'
import { isPassingMoment, paceText } from './showPace'

const pause: PauseView = {
  since: 1_000_000,
  missingTeams: [],
  forMissingTeam: false,
  intro: false,
  reading: false,
  standings: false,
  introEndsAt: null,
  greetingStartsAt: null,
  greetings: [],
  endsAt: null,
}
const reading = { ...pause, reading: true, endsAt: 1_004_000 }
const standings = { ...pause, standings: true, endsAt: 1_005_000 }

function matchIn(paused: PauseView | null, round = {}): MatchView {
  const match = roomInRound(round, { pause: paused }).match!
  return {
    ...match,
    scores: [
      { team: 'RED', name: 'Rot', points: 20 },
      { team: 'BLUE', name: 'Blau', points: 5 },
    ],
  }
}

describe('the pace of the show', () => {
  it('goes on by itself after reading and after standings with an end', () => {
    expect(isPassingMoment(reading)).toBe(true)
    expect(isPassingMoment(standings)).toBe(true)
    expect(isPassingMoment({ ...standings, endsAt: null })).toBe(false)
    expect(isPassingMoment(pause)).toBe(false)
    expect(isPassingMoment(null)).toBe(false)
  })

  it('sends nobody to the sofas while a question is read', () => {
    expect(breakIn(matchIn(reading))).toBeUndefined()
    expect(breakIn(matchIn(pause))).toBe(pause)
  })

  it('asks everyone to read a new question first', () => {
    expect(paceText(matchIn(reading))).toBe('Erst lesen, dann antworten')
  })

  it('adds the points of the running round to the standings, as often as it counts', () => {
    const round = { multiplier: 2, content: { roundPoints: { RED: 10 } } }

    expect(paceText(matchIn(standings, round))).toBe('Zwischenstand: Rot 40 · Blau 5')
  })

  it('shows the standings of a game that keeps no points of its own', () => {
    expect(paceText(matchIn(standings, { multiplier: 1, content: {} }))).toBe(
      'Zwischenstand: Rot 20 · Blau 5',
    )
  })

  it('says nothing while the round runs or pauses', () => {
    expect(paceText(matchIn(null))).toBeNull()
    expect(paceText(matchIn(pause))).toBeNull()
  })
})
