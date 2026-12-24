import { useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { PixelRaceView } from '@/generated/messages'
import { RaceWatch, type Send } from './race/RaceWatch'

const LOOK_MILLIS = 100

/** What this device knows about the race, kept up to date by views and movements. */
export function useRaceWatch(view: PixelRaceView, mayAct = false, send?: Send) {
  const [watch] = useState(() => new RaceWatch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => {
    watch.letAct(mayAct)
  }, [watch, mayAct])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  return watch
}

/**
 * A plain value from the pictures, which come past React. The component renders anew only when the
 * value changes.
 */
export function useWatched<Value extends string | number | boolean | null>(read: () => Value) {
  const [value, setValue] = useState(read)
  useEffect(() => {
    const looking = setInterval(() => setValue(read()), LOOK_MILLIS)
    return () => clearInterval(looking)
  }, [read])
  return value
}
