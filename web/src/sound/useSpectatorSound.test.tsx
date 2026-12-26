import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { RoomView, RoundEffectOccurred } from '@/generated/messages'
import { installFakeAudioContext } from '@/test/FakeAudioContext'
import { SoundBoard } from './SoundBoard'
import { useSpectatorSound } from './useSpectatorSound'

const survey = (id: number, effect: Record<string, unknown>): NumberedShowMoment => ({
  id,
  moment: {
    type: 'roundEffect',
    roundType: 'surveyBoard',
    effect,
  } as unknown as RoundEffectOccurred,
})

describe('the audience on the television', () => {
  let playRecording: ReturnType<typeof vi.spyOn>
  let moments: NumberedShowMoment[]

  beforeEach(() => {
    window.localStorage.clear()
    installFakeAudioContext({ startsRunning: true })
    playRecording = vi.spyOn(SoundBoard.prototype, 'playRecording').mockReturnValue(true)
    moments = []
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  function television({
    betweenMillis = 200,
    phase = 'ROUND',
  }: { betweenMillis?: number; phase?: RoomView['phase'] } = {}) {
    const hook = renderHook(() => useSpectatorSound(phase), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ShowMomentsContext value={moments}>{children}</ShowMomentsContext>
      ),
    })
    return (...next: NumberedShowMoment[]) => {
      moments = next
      hook.rerender()
      vi.advanceTimersByTime(betweenMillis)
    }
  }

  it('claps once for points in a question', () => {
    television()(survey(1, { type: 'revealed', position: 1, scored: true }))

    expect(playRecording.mock.calls).toEqual([['applause', 0]])
  })

  it('says "Oooh" once for mistakes in quick succession', () => {
    const receive = television()
    receive(survey(1, { type: 'struck', team: 'RED', count: 1 }))
    receive(survey(2, { type: 'struck', team: 'RED', count: 2 }))

    expect(playRecording.mock.calls).toEqual([['ooh']])
  })

  it('cheers for the winners only when they lift the trophy', () => {
    const receive = television({ betweenMillis: 20 })
    receive({ id: 1, moment: { type: 'scoreChanged', team: 'RED', points: 10 } })
    receive({ id: 2, moment: { type: 'eveningFinished', winner: 'RED' } })
    vi.advanceTimersByTime(200)

    const starts = playRecording.mock.calls.map((call: unknown[]) => call[1] as number)
    expect(starts.length).toBeGreaterThan(1)
    expect(Math.min(...starts)).toBe(3)
  })

  it('does not cheer for the last points before the winners on a slow television', () => {
    const receive = television({ betweenMillis: 1_000, phase: 'RESULT' })
    receive({ id: 1, moment: { type: 'scoreChanged', team: 'RED', points: 10 } })
    expect(playRecording).not.toHaveBeenCalled()

    receive({ id: 2, moment: { type: 'eveningFinished', winner: 'RED' } })
    expect(playRecording).toHaveBeenCalled()
  })

  it('cheers for both teams after the fanfare of a draw', () => {
    television()({ id: 1, moment: { type: 'eveningFinished', winner: null } })

    const starts = playRecording.mock.calls.map((call: unknown[]) => call[1] as number)
    expect(Math.min(...starts)).toBe(1.7)
  })

  it('stays silent while muted', () => {
    window.localStorage.setItem('friendsduel.spectatorMuted', 'true')
    television()(survey(1, { type: 'revealed', position: 1, scored: true }))

    expect(playRecording).not.toHaveBeenCalled()
  })
})
