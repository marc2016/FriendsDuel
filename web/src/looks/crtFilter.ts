import { useSyncExternalStore } from 'react'

/** The picture of a tube television over the look Pixel: on, unless this device switched it off. */

const STORAGE_NAME = 'friendsduel.crtFilter'

const listeners = new Set<() => void>()
let on: boolean | undefined

// Browsers that allow the page no storage throw; the choice then holds until the page is reloaded.
function rememberedCrtFilter() {
  try {
    return window.localStorage.getItem(STORAGE_NAME) !== 'off'
  } catch {
    return true
  }
}

function crtFilterOn() {
  return (on ??= rememberedCrtFilter())
}

export function switchCrtFilter(next: boolean) {
  on = next
  try {
    window.localStorage.setItem(STORAGE_NAME, next ? 'on' : 'off')
  } catch {
    // Not remembered, see above.
  }
  listeners.forEach((listener) => listener())
}

/** Reads the choice of the device anew, as after a reload of the page. */
export function readCrtFilterAnew() {
  on = undefined
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useCrtFilter() {
  return useSyncExternalStore(subscribe, crtFilterOn)
}
