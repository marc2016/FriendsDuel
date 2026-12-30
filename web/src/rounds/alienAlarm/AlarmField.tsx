import { useContext, useEffect, useRef, useState, type PointerEvent } from 'react'
import { RoomPlayersContext } from '@/connection/roomPlayers'
import { useLatestShowMoment } from '@/connection/showMoments'
import { cn } from '@/lib/utils'
import { fieldPoint, type AlarmWatch } from './game/AlarmWatch'
import type { AlarmGame } from './game/AlarmGame'
import { startAlarm as startAlarm3d } from './game/alarm3d'
import type { Point } from './game/field'
import { loadAlarmGame } from './loadAlarmGame'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'

type AlarmFieldProps = {
  watch: AlarmWatch
  label: string
  className?: string
  /** A finger or the mouse is at this place of the field; `pressed` when it just went down. */
  onPoint?: (point: Point, pressed: boolean) => void
  onLetGo?: () => void
}

/** The moon with the station. Phaser draws it and is loaded only for this. */
export function AlarmField({ watch, label, className, onPoint, onLetGo }: AlarmFieldProps) {
  const look = useLook()
  const in3d = useFieldIn3d('alienAlarm')
  const place = useRef<HTMLDivElement>(null)
  const game = useRef<AlarmGame | null>(null)
  const players = useContext(RoomPlayersContext)
  const playersNow = useRef(players)
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')
  const wave = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.effect.type === 'shockWave',
  )

  useEffect(() => {
    playersNow.current = players
  }, [players])

  useEffect(() => {
    let left = false
    void (in3d ? Promise.resolve({ startAlarm: startAlarm3d }) : loadAlarmGame()).then(
      ({ startAlarm }) => {
        if (!left && place.current) {
          game.current = startAlarm(place.current, watch, () => playersNow.current)
          setStatus('shown')
        }
      },
      () => setStatus('failed'),
    )
    return () => {
      left = true
      game.current?.stop()
      game.current = null
    }
  }, [look, in3d, watch])

  const waveId = wave?.id
  useEffect(() => {
    if (waveId !== undefined) {
      game.current?.shockWave()
    }
  }, [waveId])

  const pointed = (event: PointerEvent, pressed: boolean) =>
    onPoint?.(
      fieldPoint(place.current!.getBoundingClientRect(), event.clientX, event.clientY),
      pressed,
    )

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'relative overflow-hidden select-none',
        onPoint && 'cursor-crosshair touch-none',
        className,
      )}
      onPointerDown={(event) => {
        if (onPoint) {
          event.currentTarget.setPointerCapture?.(event.pointerId)
          pointed(event, true)
        }
      }}
      onPointerMove={(event) => pointed(event, false)}
      onPointerUp={onLetGo}
      onPointerCancel={onLetGo}
    >
      <div ref={place} className="absolute inset-0" />
      {status !== 'shown' && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Die Raumstation wird geladen …'
            : 'Die Raumstation konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
    </div>
  )
}
