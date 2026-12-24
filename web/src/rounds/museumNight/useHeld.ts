import { useCallback, useEffect, useRef, type PointerEvent } from 'react'

type Hold = {
  /** The key that does the same as the button. */
  key: string
  enabled: boolean
  onHold: () => void
  onLetGo?: () => void
}

/** What a button needs that counts for as long as a finger, the mouse or a key holds it. */
export function useHeld(hold: Hold) {
  const now = useRef(hold)
  const held = useRef(false)

  const press = useCallback(() => {
    if (now.current.enabled && !held.current) {
      held.current = true
      now.current.onHold()
    }
  }, [])
  const letGo = useCallback(() => {
    if (held.current) {
      held.current = false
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
