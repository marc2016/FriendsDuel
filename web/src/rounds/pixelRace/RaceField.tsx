import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { SignalAt } from '@/rounds/roundTypes'
import { loadRaceGame } from './loadRaceGame'
import type { RaceGame } from './race/RaceGame'
import type { RaceWatch } from './race/RaceWatch'
import { startRace as startRace3d } from './race/race3d'
import { TrafficLight } from './TrafficLight'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'

type RaceFieldProps = {
  watch: RaceWatch
  signalAt?: SignalAt
  driving: boolean
  /** Shows only a part around the own car. */
  close?: boolean
  className?: string
}

/** The track with the cars. Phaser draws it and is loaded only for this. */
export function RaceField({ watch, signalAt, driving, close = false, className }: RaceFieldProps) {
  const look = useLook()
  const in3d = useFieldIn3d('pixelRace')
  const place = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')

  useEffect(() => {
    let left = false
    let game: RaceGame | undefined
    void (in3d ? Promise.resolve({ startRace: startRace3d }) : loadRaceGame()).then(
      ({ startRace }) => {
        if (!left && place.current) {
          game = startRace(place.current, watch, () => close)
          setStatus('shown')
        }
      },
      () => setStatus('failed'),
    )
    return () => {
      left = true
      game?.stop()
    }
  }, [look, in3d, watch, close])

  return (
    <div
      role="img"
      aria-label={close ? 'Die Strecke um dein Auto' : 'Die Rennstrecke'}
      className={cn('relative overflow-hidden select-none', className)}
    >
      <div ref={place} className="absolute inset-0" />
      {status === 'shown' ? (
        <TrafficLight signalAt={signalAt} driving={driving} />
      ) : (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Die Strecke wird geladen …'
            : 'Die Strecke konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
    </div>
  )
}
