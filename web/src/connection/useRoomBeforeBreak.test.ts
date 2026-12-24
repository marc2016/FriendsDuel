import { renderHook } from '@testing-library/react'
import type { MatchView, RoomView } from '@/generated/messages'
import { useRoomBeforeBreak } from './useRoomBeforeBreak'

const roomIn = (number: number, paused: boolean) =>
  ({
    code: 'ABCDE',
    phase: 'ROUND',
    match: {
      round: { number },
      pause: paused ? { intro: false, standings: false } : null,
      lead: null,
    } as unknown as MatchView,
  }) as RoomView

describe('the room below the break', () => {
  it('stays as it was before the pause until the evening goes on', () => {
    const playing = roomIn(1, false)
    const goesOn = roomIn(1, false)
    const { result, rerender } = renderHook(({ room }) => useRoomBeforeBreak(room), {
      initialProps: { room: playing },
    })

    rerender({ room: roomIn(1, true) })
    expect(result.current).toBe(playing)

    rerender({ room: goesOn })
    expect(result.current).toBe(goesOn)
  })

  it('is the paused room when the page has changed or was opened during the break', () => {
    const { result, rerender } = renderHook(({ room }) => useRoomBeforeBreak(room), {
      initialProps: { room: roomIn(1, false) },
    })
    const otherRound = roomIn(2, true)
    rerender({ room: otherRound })
    expect(result.current).toBe(otherRound)

    const paused = roomIn(1, true)
    expect(renderHook(() => useRoomBeforeBreak(paused)).result.current).toBe(paused)
  })
})
