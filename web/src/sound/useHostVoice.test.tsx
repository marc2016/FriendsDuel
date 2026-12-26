import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { MatchView, PauseView, RoomView } from '@/generated/messages'
import { HOST_LINES } from './hostLines'
import { useHostVoice } from './useHostVoice'

const PAUSE: PauseView = {
  since: 0,
  missingTeams: [],
  endsAt: null,
  intro: false,
  introEndsAt: null,
  greetingStartsAt: null,
  greetings: [],
} as unknown as PauseView

function roomWith(phase: RoomView['phase'], match: Partial<MatchView> = {}): RoomView {
  return {
    phase,
    teams: [
      { id: 'RED', name: 'Rot', players: [{ nickname: 'Anna' }] },
      { id: 'BLUE', name: 'Blau', players: [{ nickname: 'Ben' }] },
    ],
    match: {
      scores: [
        { team: 'RED', name: 'Rot', points: 100 },
        { team: 'BLUE', name: 'Blau', points: 90 },
      ],
      upcoming: { number: 2, count: 3, roundType: 'taboo', hidden: false },
      winner: null,
      pause: null,
      lead: null,
      ...match,
    },
  } as unknown as RoomView
}

function points(id: number, team: 'RED' | 'BLUE', total = 110): NumberedShowMoment {
  return { id, moment: { type: 'scoreChanged', team, points: total } }
}

describe('useHostVoice', () => {
  const said: string[] = []
  let moments: NumberedShowMoment[] = []
  let speaking = false
  const speak = (line: string) => {
    said.push(line)
  }
  const isSpeaking = () => speaking

  function hostIn(room: RoomView, standings = false) {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShowMomentsContext value={moments}>{children}</ShowMomentsContext>
    )
    const { rerender } = renderHook(
      ({ room, standings }) => useHostVoice(room, standings, 0, speak, isSpeaking),
      { initialProps: { room, standings }, wrapper },
    )
    return (next: RoomView, nextStandings = false) => {
      rerender({ room: next, standings: nextStandings })
      vi.advanceTimersByTime(2_000)
    }
  }

  beforeEach(() => {
    vi.useFakeTimers({ now: 0 })
    said.length = 0
    moments = []
    speaking = false
  })

  afterEach(() => {
    expect(said.filter((line) => !(line in HOST_LINES))).toEqual([])
    vi.useRealTimers()
  })

  it('tells the standings after a game and then announces the next one, each once', () => {
    const show = hostIn(roomWith('ROUND'))
    show(roomWith('ROUND_BREAK'), true)
    show(roomWith('ROUND_BREAK'), true)
    show(roomWith('ROUND_BREAK'))
    show(roomWith('ROUND_BREAK'))

    expect(said).toEqual(['standings-close-red', 'game-taboo'])
  })

  it('says nothing about what the screen already shows when it opens', () => {
    const show = hostIn(roomWith('ROUND_BREAK'))
    show(roomWith('ROUND_BREAK'))

    expect(said).toEqual([])
  })

  it('keeps a hidden game to himself', () => {
    const show = hostIn(roomWith('ROUND'))
    show(
      roomWith('ROUND_BREAK', {
        upcoming: { number: 2, count: 3, roundType: null, hidden: true } as never,
      }),
    )

    expect(said).toEqual([])
  })

  it('greets one player after the other, then announces the first game', () => {
    const intro = {
      ...PAUSE,
      intro: true,
      greetingStartsAt: 0,
      introEndsAt: 8_000,
      greetings: [
        { nickname: 'Anna', sentence: 3 },
        { nickname: 'Ben', sentence: 0 },
      ],
    } as PauseView
    const show = hostIn(roomWith('LOBBY', { pause: null }))
    show(roomWith('ROUND_BREAK', { pause: intro }))
    vi.setSystemTime(5_000)
    show(roomWith('ROUND_BREAK', { pause: intro }))
    show(roomWith('ROUND_BREAK', { pause: intro }))
    show(roomWith('ROUND_BREAK'))

    expect(said).toEqual(['greeting-3-red', 'greeting-0-blue', 'game-taboo'])
  })

  it('leads into the break and out of it', () => {
    const show = hostIn(roomWith('ROUND'))
    show(roomWith('ROUND', { pause: PAUSE }))
    show(roomWith('ROUND', { pause: { ...PAUSE, endsAt: 9_000 } }))
    show(roomWith('ROUND'))
    show(roomWith('ROUND', { pause: { ...PAUSE, since: 50_000, missingTeams: ['BLUE'] } }))

    expect(said).toEqual(['break-welcome', 'break-goodbye', 'break-waiting-blue'])
  })

  it('congratulates the winners after the fanfare', () => {
    const show = hostIn(roomWith('ROUND'))
    show(roomWith('RESULT', { winner: 'BLUE' }))

    expect(said).toEqual(['farewell-blue'])
  })

  it('comments on points now and then, but not on every one', () => {
    const show = hostIn(roomWith('ROUND'))
    moments = [points(1, 'RED')]
    show(roomWith('ROUND'))
    moments = [points(2, 'BLUE')]
    show(roomWith('ROUND'))
    expect(said).toEqual(['points-1-red'])

    vi.advanceTimersByTime(20_000)
    moments = [points(3, 'BLUE')]
    show(roomWith('ROUND'))
    expect(said).toEqual(['points-1-red', 'points-0-blue'])
  })

  it('does not cheer when the room admin takes points away', () => {
    const show = hostIn(roomWith('ROUND'))
    moments = [points(1, 'RED', 80)]
    show(roomWith('ROUND'))

    expect(said).toEqual([])
  })

  it('does not announce the game again after a break', () => {
    const show = hostIn(roomWith('ROUND'))
    show(roomWith('ROUND_BREAK'))
    show(roomWith('ROUND_BREAK', { pause: PAUSE }))
    show(roomWith('ROUND_BREAK'))

    expect(said).toEqual(['game-taboo', 'break-welcome'])
  })

  it('does not talk over himself', () => {
    const show = hostIn(roomWith('ROUND'))
    speaking = true
    moments = [points(1, 'RED')]
    show(roomWith('ROUND'))

    expect(said).toEqual([])
  })
})
