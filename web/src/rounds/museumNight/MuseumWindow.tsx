import { useContext, useEffect, useRef, useState } from 'react'
import { RoomPlayersContext } from '@/connection/roomPlayers'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { MuseumNightEffectUnion } from '@/generated/messages'
import { cn } from '@/lib/utils'
import type { Point } from '@/rounds/moving/worldMap'
import type { MuseumPicture, Shown } from './game/MuseumGame'
import type { MuseumWatch } from './game/MuseumWatch'
import { startMuseum as startMuseum3d } from './game/museum3d'
import { loadMuseumGame } from './loadMuseumGame'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'

const STILL = () => ({ x: 0, y: 0 })

type MuseumWindowProps = {
  watch: MuseumWatch
  shown: Shown
  direction?: () => Point
  label: string
  className?: string
}

/** The museum at night. Phaser draws it and is loaded only for this. */
export function MuseumWindow({
  watch,
  shown,
  direction = STILL,
  label,
  className,
}: MuseumWindowProps) {
  const look = useLook()
  const in3d = useFieldIn3d('museumNight')
  const place = useRef<HTMLDivElement>(null)
  const picture = useRef<MuseumPicture | null>(null)
  const players = useContext(RoomPlayersContext)
  const playersNow = useRef(players)
  const shownNow = useRef(shown)
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')
  const alarm = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.effect.type === 'alarmRaised',
  )
  const heard = useRef<number>(undefined)

  useEffect(() => {
    playersNow.current = players
  }, [players])

  useEffect(() => {
    shownNow.current = shown
    picture.current?.show(shown)
  }, [shown])

  useEffect(() => {
    let left = false
    void (in3d ? Promise.resolve({ startMuseum: startMuseum3d }) : loadMuseumGame()).then(
      ({ startMuseum }) => {
        if (!left && place.current) {
          picture.current = startMuseum(
            place.current,
            watch,
            () => playersNow.current,
            direction,
            shownNow.current,
          )
          setStatus('shown')
        }
      },
      () => setStatus('failed'),
    )
    return () => {
      left = true
      picture.current?.stop()
      picture.current = null
    }
  }, [look, in3d, watch, direction])

  useEffect(() => {
    if (alarm?.moment.type !== 'roundEffect' || heard.current === alarm.id) {
      return
    }
    heard.current = alarm.id
    const effect = alarm.moment.effect as MuseumNightEffectUnion
    if (effect.type === 'alarmRaised') {
      picture.current?.alarm(effect)
    }
  }, [alarm])

  return (
    <div role="img" aria-label={label} className={cn('relative overflow-hidden', className)}>
      <div ref={place} className="absolute inset-0" />
      {status !== 'shown' && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Das Museum wird geladen …'
            : 'Das Museum konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
    </div>
  )
}
