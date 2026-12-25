import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport
  viewport?.addEventListener('resize', onChange)
  window.addEventListener('resize', onChange)
  return () => {
    viewport?.removeEventListener('resize', onChange)
    window.removeEventListener('resize', onChange)
  }
}

/** The height in pixels that is left above the keyboard of a phone, which `dvh` does not know. */
export function useVisibleHeight() {
  return useSyncExternalStore(
    subscribe,
    () => Math.round(window.visualViewport?.height ?? window.innerHeight),
    () => 0,
  )
}
