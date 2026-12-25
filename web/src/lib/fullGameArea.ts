import { useEffect, useSyncExternalStore } from 'react'

/**
 * Whether the game area fills the whole screen of this device (issue 338): the wall without the
 * teams and the studio around it. Where the browser offers it, the page also leaves the window for
 * the real full-screen mode; an iPhone does not, there the wall fills the window alone. The choice
 * holds from game to game, because a browser only goes full-screen on a tap or a click.
 */

const listeners = new Set<() => void>()
let full = false

function set(next: boolean) {
  if (full === next) return
  full = next
  listeners.forEach((listener) => listener())
}

export function fillScreenWithGameArea() {
  set(true)
  // The whole document and not the wall alone, so that dialogs still open above it.
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {
    // Refused, for example inside a frame: the wall still fills the window.
  })
}

export function shrinkGameArea() {
  if (!full) return
  set(false)
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
}

// Esc and the gestures of a phone end the full-screen mode without the button.
function onFullscreenChange() {
  if (!document.fullscreenElement) set(false)
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) document.addEventListener('fullscreenchange', onFullscreenChange)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) document.removeEventListener('fullscreenchange', onFullscreenChange)
  }
}

export function useFullGameArea() {
  return useSyncExternalStore(subscribe, () => full)
}

/** Leads back to the normal view once no game is running or coming up any more. */
export function useFullGameAreaWhile(playing: boolean) {
  // Listens also between two games, when no wall with the button is there.
  useFullGameArea()
  useEffect(() => {
    if (!playing) shrinkGameArea()
  }, [playing])
}
