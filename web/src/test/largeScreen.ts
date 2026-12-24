/** Lets `useWideScreen` see a large screen until `vi.unstubAllGlobals()`. */
export function onLargeScreen() {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}
