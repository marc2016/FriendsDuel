import { useContext, useEffect, useRef, useState } from 'react'
import { RoomPlayersContext } from '@/connection/roomPlayers'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { HideAndSeekEffectUnion } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { loadWorldGame } from './loadWorldGame'
import type { Arrow, WorldPicture, WorldWindow } from './world/WorldGame'
import type { Watch } from './world/Watch'
import { startWorld as startWorld3d } from './world/world3d'
import type { Point } from '@/rounds/moving/worldMap'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'

const ARROW_MILLIS = 2000
const STILL = () => ({ x: 0, y: 0 })

type WorldWindowsProps = {
  watch: Watch
  windows: WorldWindow[]
  direction?: () => Point
  label: string
  className?: string
}

/** One or more windows onto the scrolling world. Phaser draws them and is loaded only for this. */
export function WorldWindows({
  watch,
  windows,
  direction = STILL,
  label,
  className,
}: WorldWindowsProps) {
  const look = useLook()
  const in3d = useFieldIn3d('hideAndSeek')
  const place = useRef<HTMLDivElement>(null)
  const picture = useRef<WorldPicture | null>(null)
  const players = useContext(RoomPlayersContext)
  const playersNow = useRef(players)
  const windowsNow = useRef(windows)
  const [arrows, setArrows] = useState<Arrow[]>([])
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')
  const giggled = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.effect.type === 'giggled',
  )
  const heard = useRef<number>(undefined)

  useEffect(() => {
    playersNow.current = players
  }, [players])

  const layout = JSON.stringify(windows)
  useEffect(() => {
    windowsNow.current = JSON.parse(layout) as WorldWindow[]
    picture.current?.show(windowsNow.current)
  }, [layout])

  useEffect(() => {
    let left = false
    void (in3d ? Promise.resolve({ startWorld: startWorld3d }) : loadWorldGame()).then(
      ({ startWorld }) => {
        if (!left && place.current) {
          picture.current = startWorld(
            place.current,
            watch,
            () => playersNow.current,
            direction,
            windowsNow.current,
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
    if (giggled?.moment.type !== 'roundEffect' || heard.current === giggled.id) {
      return
    }
    heard.current = giggled.id
    const effect = giggled.moment.effect as HideAndSeekEffectUnion
    if (effect.type === 'giggled') {
      setArrows(picture.current?.giggle(effect.places) ?? [])
    }
  }, [giggled])

  useEffect(() => {
    if (arrows.length > 0) {
      const over = setTimeout(() => setArrows([]), ARROW_MILLIS)
      return () => clearTimeout(over)
    }
  }, [arrows])

  return (
    <div role="img" aria-label={label} className={cn('relative overflow-hidden', className)}>
      <div ref={place} className="absolute inset-0" />
      {status !== 'shown' && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Die Welt wird geladen …'
            : 'Die Welt konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
      {arrows.map(({ key, x, y, angle }) => (
        <span
          key={key}
          data-testid="giggle-arrow"
          className="absolute font-display text-3xl text-gold"
          style={{
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            transform: `translate(-50%, -50%) rotate(${angle}rad)`,
          }}
        >
          ➤
        </span>
      ))}
    </div>
  )
}
