import type { CSSProperties } from 'react'
import { usePlayingShowMoment } from '@/connection/showMoments'
import type { ConfettiBombEffectUnion } from '@/generated/messages'

const FALLING_MILLIS = 6_000
const PIECES = 120
const COLOURS = ['red', 'blue', 'yellow', 'green', 'white', 'purple']

/** The bomb goes off: confetti of every colour rains over the picture of the round. */
export function ConfettiRain() {
  const popped = usePlayingShowMoment(
    (moment) =>
      moment.type === 'roundEffect' &&
      moment.roundType === 'confettiBomb' &&
      (moment.effect as ConfettiBombEffectUnion).type === 'bombWentOff',
    FALLING_MILLIS,
  )
  if (!popped) return null
  return (
    <div
      key={popped.id}
      data-testid="confetti-rain"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden motion-reduce:hidden"
    >
      {Array.from({ length: PIECES }, (_, piece) => (
        <span
          key={piece}
          className="confetti-piece animate-confetti-fall"
          style={
            {
              '--piece': `var(--bomb-${COLOURS[piece % COLOURS.length]})`,
              left: `${(piece * 61.803) % 100}%`,
              animationDelay: `${(piece * 754) % 2600}ms`,
              animationDuration: `${2200 + ((piece * 377) % 1100)}ms`,
              '--drift': `${((piece * 5) % 13) - 6}rem`,
              '--spin': `${360 + ((piece * 97) % 720)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
