import { useSyncExternalStore } from 'react'

// The lg breakpoint of Tailwind: from here on the player pages lay their parts side by side.
const WIDE = '(min-width: 64rem)'

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isWide() {
  return typeof window.matchMedia === 'function' && window.matchMedia(WIDE).matches
}

/** Whether the screen is at least as wide as the lg breakpoint, updated when it changes. */
export function useWideScreen() {
  return useSyncExternalStore(subscribe, isWide, () => false)
}
