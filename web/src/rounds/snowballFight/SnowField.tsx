import { useContext, useEffect, useRef, useState, type PointerEvent } from 'react'
import { RoomPlayersContext } from '@/connection/roomPlayers'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'
import { startFight as startFight3d } from './game/fight3d'
import type { FightGame } from './game/FightGame'
import type { FightWatch } from './game/FightWatch'
import type { Point } from './game/field'
import { loadFightGame } from './loadFightGame'

type SnowFieldProps = {
  watch: FightWatch
  className?: string
  /** The viewer throws from this device. */
  plays?: boolean
}

/** The snowy field. Phaser draws it and is loaded only for this. */
export function SnowField({ watch, className, plays = false }: SnowFieldProps) {
  const look = useLook()
  const in3d = useFieldIn3d('snowballFight')
  const players = useContext(RoomPlayersContext)
  const playersNow = useRef(players)
  const place = useRef<HTMLDivElement>(null)
  const game = useRef<FightGame | null>(null)
  const touched = useRef<Point | null>(null)
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')

  useEffect(() => {
    playersNow.current = players
  }, [players])

  useEffect(() => {
    let left = false
    void (in3d ? Promise.resolve({ startFight: startFight3d }) : loadFightGame()).then(
      ({ startFight }) => {
        if (!left && place.current) {
          game.current = startFight(place.current, watch, () => playersNow.current)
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

  const pressed = (event: PointerEvent) => {
    if (event.button !== 0) {
      return
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
    touched.current = { x: event.clientX, y: event.clientY }
  }
  const moved = (event: PointerEvent) => {
    const from = touched.current
    if (from && game.current) {
      const way = { x: event.clientX - from.x, y: event.clientY - from.y }
      watch.pullTo(game.current.inPixels(way))
    }
  }
  const letGo = () => {
    if (touched.current) {
      touched.current = null
      watch.letFly()
    }
  }

  return (
    <div
      role="img"
      aria-label="Das verschneite Feld mit beiden Teams"
      className={cn(
        'relative overflow-hidden select-none',
        plays && 'cursor-crosshair touch-none',
        className,
      )}
      {...(plays && {
        onPointerDown: pressed,
        onPointerMove: moved,
        onPointerUp: letGo,
        onPointerCancel: () => {
          touched.current = null
          watch.pullTo(null)
        },
        onContextMenu: (event) => event.preventDefault(),
      })}
    >
      <div ref={place} className="absolute inset-0" />
      {status !== 'shown' && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Das Feld wird geladen …'
            : 'Das Feld konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
    </div>
  )
}
