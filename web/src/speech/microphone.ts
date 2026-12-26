import { useSyncExternalStore } from 'react'

// Whether this device is recording a spoken answer, so that its own sounds stay out of it.
let recordings = 0
const listeners = new Set<() => void>()

function change(by: number) {
  recordings += by
  listeners.forEach((listener) => listener())
}

/** Tells that a recording begins; the returned function tells once that it is over. */
export function microphoneOpens() {
  let open = true
  change(1)
  return () => {
    if (!open) return
    open = false
    change(-1)
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useMicrophoneOpen() {
  return useSyncExternalStore(subscribe, () => recordings > 0)
}
