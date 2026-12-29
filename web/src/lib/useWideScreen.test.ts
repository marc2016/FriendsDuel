import { readdirSync, readFileSync } from 'node:fs'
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

  it('is false on a narrow screen and true once the screen reaches the md breakpoint', () => {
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

describe('the breakpoints in the style sheets', () => {
  // A phone held sideways is wider than md, but counts as a phone (issue 468).
  it('ask for some height as well', () => {
    const sheets = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((name) =>
      name.endsWith('.css'),
    )
    const byWidthAlone = sheets.flatMap((name) =>
      readFileSync(`src/${name}`, 'utf8')
        .split('{')
        .map((part) => part.slice(part.lastIndexOf('@media')))
        .filter((query) => query.startsWith('@media') && query.includes('--breakpoint-'))
        .filter((query) => !query.includes('height')),
    )

    expect(sheets).toContain('index.css')
    expect(byWidthAlone).toEqual([])
  })
})
