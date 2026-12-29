import { act, renderHook } from '@testing-library/react'
import type { RoomView } from '@/generated/messages'
import { STANDINGS_MILLIS, useStandings } from './useStandings'

const inPhase = (phase: RoomView['phase']) => ({ phase }) as RoomView

describe('useStandings', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('shows the standings for a moment after a game', () => {
    const { result, rerender } = renderHook(({ room }) => useStandings(room), {
      initialProps: { room: inPhase('ROUND') },
    })
    expect(result.current).toBe(false)

    rerender({ room: inPhase('ROUND_BREAK') })
    expect(result.current).toBe(true)

    act(() => void vi.advanceTimersByTime(STANDINGS_MILLIS))
    expect(result.current).toBe(false)
  })

  it('shows none when the room admin changed to another game', () => {
    const { result, rerender } = renderHook(({ room }) => useStandings(room), {
      initialProps: { room: inPhase('ROUND') },
    })
    rerender({ room: { phase: 'ROUND_BREAK', match: { round: null } } as RoomView })

    expect(result.current).toBe(false)
  })

  it('ends them as soon as the next game starts', () => {
    const { result, rerender } = renderHook(({ room }) => useStandings(room), {
      initialProps: { room: inPhase('ROUND') },
    })
    rerender({ room: inPhase('ROUND_BREAK') })
    rerender({ room: inPhase('ROUND') })

    expect(result.current).toBe(false)
  })

  it.each(['LOBBY', undefined] as const)('shows none before the first game, after %s', (before) => {
    const { result, rerender } = renderHook(({ room }) => useStandings(room), {
      initialProps: { room: before && inPhase(before) } as { room: RoomView | undefined },
    })
    rerender({ room: inPhase('ROUND_BREAK') })

    expect(result.current).toBe(false)
  })
})
