import { useCallback, useEffect, useRef, type PointerEvent } from 'react'

type Hold = {
  /** The key that does the same as the button. */
  key: string
  enabled: boolean
  onHold: () => void
  onLetGo?: () => void
  /** Repeats `onHold` after so many milliseconds for as long as the button is held. */
  againAfterMillis?: number
}

/** What a button needs that counts for as long as a finger, the mouse or a key holds it. */
export function useHeld(hold: Hold) {
  const now = useRef(hold)
  const held = useRef(false)
  const again = useRef<ReturnType<typeof setInterval>>(undefined)

  const press = useCallback(() => {
    if (now.current.enabled && !held.current) {
      held.current = true
      now.current.onHold()
      if (now.current.againAfterMillis) {
        again.current = setInterval(() => now.current.onHold(), now.current.againAfterMillis)
      }
    }
  }, [])
  const letGo = useCallback(() => {
    if (held.current) {
      held.current = false
      clearInterval(again.current)
      now.current.onLetGo?.()
    }
  }, [])

  useEffect(() => {
    now.current = hold
    // A button that is taken away under the finger never hears that it was let go.
    if (!hold.enabled) {
      letGo()
    }
  })

  useEffect(() => () => clearInterval(again.current), [])

  const { key } = hold
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key === key) {
        event.preventDefault()
        if (!event.repeat) {
          press()
        }
      }
    }
    const up = (event: KeyboardEvent) => {
      if (event.key === key) {
        letGo()
      }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', letGo)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', letGo)
    }
  }, [key, press, letGo])

  return {
    onPointerDown: (event: PointerEvent) => {
      event.preventDefault()
      event.currentTarget.setPointerCapture?.(event.pointerId)
      press()
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
    onLostPointerCapture: letGo,
  }
}
