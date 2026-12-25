import { createContext, useContext, useSyncExternalStore } from 'react'

/**
 * While a television shows the room, the phone of a player is the desk (issue 224): the question or
 * the picture stands on the television alone, the phone keeps the input and what only this player
 * may see. A round type takes part with `onTelevision` in its task panel and asks
 * `useOnTelevision` in its phone view.
 */
const OnTelevision = createContext(false)

export const OnTelevisionProvider = OnTelevision.Provider

/** Whether the television shows the question or the picture instead of this phone. */
export function useOnTelevision() {
  return useContext(OnTelevision)
}

// Not everybody sees the television, for example over a call. The choice holds from game to game
// until the page is loaded anew.
const listeners = new Set<() => void>()
let shownHereToo = false

export function showHereToo(next: boolean) {
  shownHereToo = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Whether this player wants to see on the phone as well what the television shows. */
export function useShownHereToo() {
  return useSyncExternalStore(subscribe, () => shownHereToo)
}
