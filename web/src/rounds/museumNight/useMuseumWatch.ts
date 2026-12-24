import { useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { MuseumNightView } from '@/generated/messages'
import { MuseumWatch, type Send } from './game/MuseumWatch'

const LOOK_MILLIS = 100

/** What this device knows about the museum, kept up to date by views and movements. */
export function useMuseumWatch(view: MuseumNightView, mayWalk = false, send?: Send) {
  const [watch] = useState(() => new MuseumWatch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => {
    watch.letWalk(mayWalk)
  }, [watch, mayWalk])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  return watch
}

/**
 * Something the watch knows, looked up ten times a second, because movements do not render the
 * page. `look` has to keep its identity and return a plain value.
 */
export function useWatched<Value extends string | number | boolean | undefined>(
  look: () => Value,
): Value {
  const [value, setValue] = useState(look)
  useEffect(() => {
    const looking = setInterval(() => setValue(look()), LOOK_MILLIS)
    return () => clearInterval(looking)
  }, [look])
  return value
}
