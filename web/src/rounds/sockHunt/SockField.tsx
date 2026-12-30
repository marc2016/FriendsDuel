import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { useFieldIn3d } from '@/looks/stage3d/fields'
import { startHunt as startHunt3d } from './game/hunt3d'
import type { HuntGame } from './game/HuntGame'
import type { HuntWatch } from './game/HuntWatch'
import type { Point } from './game/yard'
import { loadHuntGame } from './loadHuntGame'

/** So far a finger may slip and still taps instead of looking around. */
const TAP_REACH = 8

type SockFieldProps = {
  watch: HuntWatch
  className?: string
  /** Shows only the part of the yard around the own crosshair, for a small screen. */
  closeUp?: boolean
  /** The viewer throws from this device. */
  plays?: boolean
}

/** The yard. Phaser draws it and is loaded only for this. */
export function SockField({ watch, className, closeUp = false, plays = false }: SockFieldProps) {
  const look = useLook()
  const in3d = useFieldIn3d('sockHunt') && !closeUp
  const place = useRef<HTMLDivElement>(null)
  const game = useRef<HuntGame | null>(null)
  const finger = useRef<{ from: Point; last: Point; looksAround: boolean } | null>(null)
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')

  useEffect(() => {
    let left = false
    void (in3d ? Promise.resolve({ startHunt: startHunt3d }) : loadHuntGame()).then(
      ({ startHunt }) => {
        if (!left && place.current) {
          game.current = startHunt(place.current, watch, closeUp)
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
  }, [look, in3d, watch, closeUp])

  const placeOf = (event: PointerEvent): Point => {
    const { left, top } = place.current!.getBoundingClientRect()
    return { x: event.clientX - left, y: event.clientY - top }
  }
  const inYard = ({ x, y }: Point) => game.current?.pointAt(x, y)

  const pressed = (event: PointerEvent) => {
    const at = placeOf(event)
    if (event.button === 2) {
      watch.reload()
    } else if (closeUp) {
      event.currentTarget.setPointerCapture?.(event.pointerId)
      finger.current = { from: at, last: at, looksAround: false }
    } else if (event.button === 0) {
      watch.throwPeg(inYard(at))
    }
  }
  const moved = (event: PointerEvent) => {
    const at = placeOf(event)
    if (!closeUp) {
      const point = inYard(at)
      if (point) {
        watch.aimAt(point)
      }
      return
    }
    const touch = finger.current
    if (!touch) {
      return
    }
    touch.looksAround ||= Math.hypot(at.x - touch.from.x, at.y - touch.from.y) > TAP_REACH
    if (touch.looksAround) {
      game.current?.lookAround(at.x - touch.last.x, at.y - touch.last.y)
      touch.last = at
    }
  }
  const letGo = () => {
    const touch = finger.current
    finger.current = null
    if (touch && !touch.looksAround) {
      watch.throwPeg(inYard(touch.from))
    }
  }

  return (
    <div
      role="img"
      aria-label="Der Hinterhof mit den fliegenden Socken"
      className={cn(
        'relative overflow-hidden select-none',
        plays && 'cursor-none touch-none',
        className,
      )}
      {...(plays && {
        onPointerDown: pressed,
        onPointerMove: moved,
        onPointerUp: letGo,
        onPointerCancel: () => {
          finger.current = null
        },
        onContextMenu: (event) => event.preventDefault(),
      })}
    >
      <div ref={place} className="absolute inset-0" />
      {status !== 'shown' && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Der Hinterhof wird geladen …'
            : 'Der Hinterhof konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
    </div>
  )
}
