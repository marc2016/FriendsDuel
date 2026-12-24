import { useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { SockHuntView } from '@/generated/messages'
import type { SignalAt } from '@/rounds/roundTypes'
import { HuntWatch, type Send } from './game/HuntWatch'

/** What this device knows about the hunt, kept up to date by views and movements. */
export function useHuntWatch(
  view: SockHuntView,
  signalAt: SignalAt = null,
  mayAct = false,
  send?: Send,
) {
  const [watch] = useState(() => new HuntWatch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => watch.startsAt(signalAt), [watch, signalAt])
  useEffect(() => watch.letAct(mayAct), [watch, mayAct])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  return watch
}
