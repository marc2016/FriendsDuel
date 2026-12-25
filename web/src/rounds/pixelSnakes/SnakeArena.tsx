import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import type { SnakesGame } from './arena/SnakesGame'
import type { Direction, SnakesWatch } from './arena/SnakesWatch'
import { loadSnakesGame } from './loadSnakesGame'

type SnakeArenaProps = {
  watch: SnakesWatch
  /** Shows only the part around the own snake, with arrows to the others. */
  close?: boolean
  direction?: Direction
  className?: string
}

/** The arena with the snakes. Phaser draws it and is loaded only for this. */
export function SnakeArena({ watch, close = false, direction, className }: SnakeArenaProps) {
  const look = useLook()
  const place = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>('loading')

  useEffect(() => {
    let left = false
    let game: SnakesGame | undefined
    void loadSnakesGame().then(
      ({ startSnakes }) => {
        if (!left && place.current) {
          game = startSnakes(place.current, watch, close, direction)
          setStatus('shown')
        }
      },
      () => setStatus('failed'),
    )
    return () => {
      left = true
      game?.stop()
    }
  }, [look, watch, close, direction])

  return (
    <div
      role="img"
      aria-label={close ? 'Die Arena um deine Schlange' : 'Die ganze Arena'}
      data-testid="snake-arena"
      className={cn(
        'relative overflow-hidden select-none in-data-[look=animated]:rounded-xl',
        className,
      )}
    >
      <div ref={place} className="absolute inset-0" />
      {status !== 'shown' && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center">
          {status === 'loading'
            ? 'Die Arena wird geladen …'
            : 'Die Arena konnte nicht geladen werden. Bitte lade die Seite neu.'}
        </p>
      )}
    </div>
  )
}
