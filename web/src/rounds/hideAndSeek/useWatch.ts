import { useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { HideAndSeekView } from '@/generated/messages'
import { loadWorldGame } from './loadWorldGame'
import { Watch, type Send } from './world/Watch'

/** What this device knows about the world, kept up to date by views and movements. */
export function useWatch(view: HideAndSeekView, mayWalk = false, send?: Send) {
  const [watch] = useState(() => new Watch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => {
    watch.letWalk(mayWalk)
  }, [watch, mayWalk])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  useEffect(() => {
    // The windows onto the world say so themselves when this fails.
    loadWorldGame().catch(() => {})
  }, [])

  return watch
}
