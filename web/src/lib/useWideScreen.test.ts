import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWideScreen } from './useWideScreen'

function fakeScreen(wide: boolean) {
  const listeners = new Set<() => void>()
  const query = {
    matches: wide,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }
  vi.stubGlobal('matchMedia', () => query)
  return {
    resize(to: boolean) {
      query.matches = to
      listeners.forEach((listener) => listener())
    },
  }
}

describe('useWideScreen', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('is false on a narrow screen and true once the screen reaches the lg breakpoint', () => {
    const screen = fakeScreen(false)
    const { result } = renderHook(() => useWideScreen())
    expect(result.current).toBe(false)

    act(() => screen.resize(true))
    expect(result.current).toBe(true)
  })

  it('is false where the browser knows no media queries', () => {
    vi.stubGlobal('matchMedia', undefined)
    const { result } = renderHook(() => useWideScreen())
    expect(result.current).toBe(false)
  })
})
