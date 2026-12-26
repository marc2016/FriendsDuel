import { useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { SnowballFightView } from '@/generated/messages'
import type { SignalAt } from '@/rounds/roundTypes'
import { FightWatch, type Send } from './game/FightWatch'

/** What this device knows about the fight, kept up to date by views and movements. */
export function useFightWatch(
  view: SnowballFightView,
  signalAt: SignalAt = null,
  mayAct = false,
  send?: Send,
) {
  const [watch] = useState(() => new FightWatch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => watch.startsAt(signalAt), [watch, signalAt])
  useEffect(() => watch.letAct(mayAct), [watch, mayAct])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  return watch
}
