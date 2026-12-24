import { useEffect, useState } from 'react'
import { onMovement } from '@/connection/movements'
import type { AlienAlarmView } from '@/generated/messages'
import { AlarmWatch, type Send } from './game/AlarmWatch'

/** What this device knows about the field, kept up to date by views and movements. */
export function useAlarmWatch(view: AlienAlarmView, mayAct = false, send?: Send) {
  const [watch] = useState(() => new AlarmWatch(view, send))

  useEffect(() => watch.viewSays(view), [watch, view])
  useEffect(() => {
    watch.letAct(mayAct)
  }, [watch, mayAct])
  useEffect(() => onMovement((movement) => watch.movementSays(movement)), [watch])

  return watch
}
