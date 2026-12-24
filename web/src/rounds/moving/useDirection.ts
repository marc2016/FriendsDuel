import { useCallback, useEffect, useRef } from 'react'
import type { Point } from './worldMap'
import { FULL_SPEED } from './steps'

const KEYS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 },
  KeyW: { x: 0, y: -1 },
  KeyS: { x: 0, y: 1 },
}

/** Where the player wants to go, from the keys or, while it is held, from the stick. */
export function useDirection() {
  const pressed = useRef(new Set<string>())
  const stick = useRef<Point>({ x: 0, y: 0 })

  useEffect(() => {
    const keys = pressed.current
    const down = (event: KeyboardEvent) => {
      if (event.code in KEYS && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        keys.add(event.code)
      }
    }
    const up = (event: KeyboardEvent) => keys.delete(event.code)
    const letGo = () => keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', letGo)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', letGo)
    }
  }, [])

  const direction = useCallback((): Point => {
    if (stick.current.x !== 0 || stick.current.y !== 0) {
      return stick.current
    }
    let x = 0
    let y = 0
    for (const code of pressed.current) {
      x += KEYS[code].x
      y += KEYS[code].y
    }
    return { x: Math.sign(x) * FULL_SPEED, y: Math.sign(y) * FULL_SPEED }
  }, [])

  const steer = useCallback((towards: Point) => {
    stick.current = towards
  }, [])

  return { direction, steer }
}
