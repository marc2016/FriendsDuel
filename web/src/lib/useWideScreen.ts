import { useCallback, useSyncExternalStore } from 'react'

// The md breakpoint of Tailwind: from 768 px on, so on every screen but a phone (a tablet, a laptop
// or a PC window), the player pages lay their parts side by side (issue 178). A phone held sideways is
// that wide too, but far too low for it (issue 468); the variants in index.css draw the same line.
const WIDE = '(min-width: 48rem) and (min-height: 30rem)'

/** Whether the media query holds on this screen, updated when that changes. */
export function useMediaQuery(media: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => {}
      const query = window.matchMedia(media)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    [media],
  )
  const holds = () => typeof window.matchMedia === 'function' && window.matchMedia(media).matches
  return useSyncExternalStore(subscribe, holds, () => false)
}

/** Whether this is a phone held sideways, the variant `sideways` of index.css. */
export function usePhoneSideways() {
  return useMediaQuery('(min-width: 35rem) and (max-height: 29.99rem)')
}

/** Whether the screen is at least as wide as the md breakpoint, updated when it changes. */
export function useWideScreen() {
  return useMediaQuery(WIDE)
}
