import { useCallback, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { Extra } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { ExtraPicture } from './ExtraPicture'
import { EXTRAS } from './pixelRaceText'
import type { Direction, RaceWatch } from './race/RaceWatch'
import { useWatched } from './useRaceWatch'

type Side = 'left' | 'right'

const KEYS: Record<string, Side> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  a: 'left',
  d: 'right',
}

/** Two large buttons to steer and the own extra between them; at a computer the keys do the same. */
export function SteeringControls({ watch, enabled }: { watch: RaceWatch; enabled: boolean }) {
  const held = useRef({ left: false, right: false })
  const extra = useWatched(useCallback(() => watch.mine()?.extra ?? null, [watch]))

  const hold = useCallback(
    (side: Side, holds: boolean) => {
      held.current[side] = holds
      const { left, right } = held.current
      watch.steer((Number(right) - Number(left)) as Direction)
    },
    [watch],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const writes = event.target instanceof HTMLElement && event.target.closest('input, textarea')
      if (writes || event.ctrlKey || event.metaKey || event.altKey) {
        return
      }
      const side = KEYS[event.key]
      if (side) {
        event.preventDefault()
        hold(side, event.type === 'keydown')
      } else if (event.key === ' ') {
        event.preventDefault()
        if (event.type === 'keydown' && !event.repeat) {
          watch.useExtra()
        }
      }
    }
    const letGo = () => {
      hold('left', false)
      hold('right', false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    window.addEventListener('blur', letGo)
    return () => {
      letGo()
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      window.removeEventListener('blur', letGo)
    }
  }, [watch, hold])

  return (
    <div className="thumbs flex w-full items-stretch justify-center gap-3 select-none">
      <SteerButton side="left" onHold={hold} />
      <div className="thumb-extra flex w-28 shrink-0 flex-col sideways:w-full items-center justify-end gap-2 md:w-auto md:pointer-fine:flex-row md:pointer-fine:gap-4">
        <p className="hidden md:pointer-fine:block">Pfeiltasten: lenken · Leertaste: Extra</p>
        <ExtraButton extra={extra} enabled={enabled} onUse={() => watch.useExtra()} />
      </div>
      <SteerButton side="right" onHold={hold} />
    </div>
  )
}

function SteerButton({ side, onHold }: { side: Side; onHold: (side: Side, on: boolean) => void }) {
  return (
    <Button
      type="button"
      variant="secondary"
      aria-label={side === 'left' ? 'Nach links lenken' : 'Nach rechts lenken'}
      className="h-40 min-w-0 flex-1 touch-none text-6xl sideways:h-32 sideways:w-full md:h-24 md:pointer-fine:hidden"
      onPointerDown={(event) => {
        event.preventDefault()
        event.currentTarget.setPointerCapture?.(event.pointerId)
        onHold(side, true)
      }}
      onPointerUp={() => onHold(side, false)}
      onPointerCancel={() => onHold(side, false)}
      onContextMenu={(event) => event.preventDefault()}
    >
      {side === 'left' ? '‹' : '›'}
    </Button>
  )
}

type ExtraButtonProps = { extra: Extra | null; enabled: boolean; onUse: () => void }

function ExtraButton({ extra, enabled, onUse }: ExtraButtonProps) {
  return (
    <Button
      type="button"
      disabled={!enabled || !extra}
      title={extra ? EXTRAS[extra].hint : undefined}
      className={cn(
        'h-full w-full touch-none sideways:h-12 sideways:flex-row flex-col gap-2 px-2 text-xl md:pointer-fine:h-14 md:pointer-fine:w-44 md:pointer-fine:flex-row',
        extra && 'motion-safe:animate-pop',
      )}
      // At once when the finger goes down, not when it lets go.
      onPointerDown={(event) => {
        event.preventDefault()
        onUse()
      }}
      onKeyDown={(event) => event.key === 'Enter' && !event.repeat && onUse()}
      onContextMenu={(event) => event.preventDefault()}
    >
      {extra ? (
        <>
          <ExtraPicture
            extra={extra}
            className="h-10 w-14 md:pointer-fine:h-8 md:pointer-fine:w-10"
          />
          {EXTRAS[extra].name}
        </>
      ) : (
        <span className="text-base whitespace-normal">Hol dir eine Kiste!</span>
      )}
    </Button>
  )
}
