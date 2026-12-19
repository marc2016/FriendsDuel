import { useSyncExternalStore } from 'react'

// The md breakpoint of Tailwind: from 768 px on, so on every screen but a phone (a tablet, a laptop
// or a PC window), the player pages lay their parts side by side (issue 178).
const WIDE = '(min-width: 48rem)'

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function isWide() {
  return typeof window.matchMedia === 'function' && window.matchMedia(WIDE).matches
}

/** Whether the screen is at least as wide as the md breakpoint, updated when it changes. */
export function useWideScreen() {
  return useSyncExternalStore(subscribe, isWide, () => false)
}
