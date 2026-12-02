import { act, renderHook } from '@testing-library/react'
import { useCountUp } from './useCountUp'

describe('useCountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'performance'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('counts from the points shown before to the new points once their change is reported', () => {
    const count = renderHook(({ points, changeId }) => useCountUp(points, changeId), {
      initialProps: { points: 10, changeId: undefined as number | undefined },
    })

    count.rerender({ points: 30, changeId: 1 })
    act(() => vi.advanceTimersByTime(400))

    expect(count.result.current).toBeGreaterThan(10)
    expect(count.result.current).toBeLessThan(30)
    act(() => vi.advanceTimersByTime(600))
    expect(count.result.current).toBe(30)
  })

  it('shows the new points at once and runs no animation frame while animations are off', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    }))
    const frames = vi.spyOn(window, 'requestAnimationFrame')
    const count = renderHook(({ points, changeId }) => useCountUp(points, changeId, 10), {
      initialProps: { points: 30, changeId: 1 },
    })

    expect(count.result.current).toBe(30)
    act(() => vi.advanceTimersByTime(1_000))
    expect(frames).not.toHaveBeenCalled()
  })
})
