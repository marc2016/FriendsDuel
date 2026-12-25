import { useCallback, useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { PixelSnakesView } from '@/generated/messages'
import { useWatched } from '@/rounds/moving/useWatched'
import { SnakesWatch, type Send } from './arena/SnakesWatch'
import { byLength } from './pixelSnakesText'

/** What this device knows about the arena, kept up to date by views and movements. */
export function useSnakesWatch(view: PixelSnakesView, mayAct = false, send?: Send) {
  const [watch] = useState(() => new SnakesWatch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => {
    watch.letAct(mayAct)
  }, [watch, mayAct])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  return watch
}

/** All snakes with their lengths, the longest first. */
export function useLengths(watch: SnakesWatch) {
  const read = useCallback(() => JSON.stringify(byLength(watch.lengths())), [watch])
  return JSON.parse(useWatched(read)) as ReturnType<SnakesWatch['lengths']>
}
