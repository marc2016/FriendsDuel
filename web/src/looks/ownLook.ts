import { useSyncExternalStore } from 'react'
import { LOOKS, type LookId } from '@/looks/looks'

/** The look this device chose for itself; without one it follows the look of its room. */

const STORAGE_NAME = 'friendsduel.look'

const listeners = new Set<() => void>()
let own: LookId | undefined
let known = false

// Also covers a look that is no longer offered.
function isLook(name: string | null): name is LookId {
  return name !== null && Object.hasOwn(LOOKS, name)
}

// Browsers that allow the page no storage throw; the choice then holds until the page is reloaded.
function rememberedLook() {
  try {
    const name = window.localStorage.getItem(STORAGE_NAME)
    return isLook(name) ? name : undefined
  } catch {
    return undefined
  }
}

function ownLook() {
  if (!known) {
    own = rememberedLook()
    known = true
  }
  return own
}

/** Chooses a look for this device, or lets it follow its room again. */
export function chooseOwnLook(next: LookId | undefined) {
  own = next
  known = true
  try {
    if (next) {
      window.localStorage.setItem(STORAGE_NAME, next)
    } else {
      window.localStorage.removeItem(STORAGE_NAME)
    }
  } catch {
    // Not remembered, see above.
  }
  listeners.forEach((listener) => listener())
}

/** Reads the choice of the device anew, as after a reload of the page. */
export function readOwnLookAnew() {
  known = false
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useOwnLook() {
  return useSyncExternalStore(subscribe, ownLook)
}
