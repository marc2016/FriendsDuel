import { act, renderHook } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { useArrivalSound, useGuestsArrive } from './useArrivalSound'

// Two guests: the limousine comes at 3 s and at 7 s, the host greets them from 13.5 s on.
const ARRIVING = {
  phase: 'ROUND_BREAK',
  teams: [
    { id: 'RED', name: 'Rot', players: [{ nickname: 'Anna' }] },
    { id: 'BLUE', name: 'Blau', players: [{ nickname: 'Ben' }] },
  ],
  match: {
    pause: {
      since: 0,
      intro: true,
      greetingStartsAt: 13_500,
      introEndsAt: 21_500,
      greetings: [{ nickname: 'Anna' }, { nickname: 'Ben' }],
    },
  },
} as unknown as RoomView
const SKIPPED = { ...ARRIVING, match: { ...ARRIVING.match, pause: null } } as RoomView

describe('the arrival of the guests', () => {
  let heard: { at: number; recording: string }[]
  const play = (recording: string) => heard.push({ at: Date.now(), recording })
  const timesOf = (recording: string) =>
    heard.filter((sound) => sound.recording === recording).map(({ at }) => at)

  beforeEach(() => {
    vi.useFakeTimers({ now: 0 })
    heard = []
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function arriving(serverClockOffset = 0) {
    return renderHook(({ room }) => useArrivalSound(room, serverClockOffset, play), {
      initialProps: { room: ARRIVING },
    })
  }

  it('cheers for each guest who steps out of the limousine', () => {
    arriving()
    vi.advanceTimersByTime(30_000)

    expect([...timesOf('arrivalCheer'), ...timesOf('arrivalApplause')]).toEqual([4_100, 8_100])
  })

  it('clicks with the flashes of the cameras, only on the red carpet', () => {
    arriving()
    vi.advanceTimersByTime(30_000)

    const clicks = timesOf('cameraClick')
    expect(clicks).toEqual(expect.arrayContaining([900, 4_750, 8_750]))
    expect(Math.max(...clicks)).toBeLessThan(11_000)
  })

  it('applauds each candidate whom the host greets in the studio', () => {
    arriving()
    vi.advanceTimersByTime(30_000)

    expect(timesOf('applause')).toEqual([13_500, 17_500])
  })

  it('falls silent when the arrival is skipped', () => {
    const { rerender } = arriving()
    vi.advanceTimersByTime(5_000)
    const before = heard.length
    rerender({ room: SKIPPED })
    vi.advanceTimersByTime(30_000)

    expect(heard).toHaveLength(before)
  })

  it('plays nothing twice when the room changes meanwhile', () => {
    const { rerender } = arriving()
    vi.advanceTimersByTime(5_000)
    rerender({ room: structuredClone(ARRIVING) })
    vi.advanceTimersByTime(30_000)

    expect(timesOf('applause')).toHaveLength(2)
    expect(timesOf('arrivalCheer')).toHaveLength(1)
  })

  it('does not catch up on what a screen missed', () => {
    arriving(10_000)
    vi.advanceTimersByTime(30_000)

    expect(timesOf('arrivalCheer')).toEqual([])
    expect(timesOf('applause')).toEqual([3_500, 7_500])
  })

  it('ends the red carpet when the greeting begins', () => {
    const { result } = renderHook(() => useGuestsArrive(ARRIVING, 0))
    expect(result.current).toBe(true)
    act(() => vi.advanceTimersByTime(14_000))
    expect(result.current).toBe(false)
  })
})
