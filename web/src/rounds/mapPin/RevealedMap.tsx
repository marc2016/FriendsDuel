import type { MapPinReveal } from '@/generated/messages'
import { GermanyMap } from '@/rounds/mapPin/GermanyMap'
import { Distances, Goal, Pin } from '@/rounds/mapPin/Marker'
import { rankOf } from '@/rounds/mapPin/texts'

const BETWEEN_PINS = 120
const BEFORE_THE_GOAL = 500

/** How long the pins take to appear, so that the ranking does not give the place away earlier. */
export const goalDelay = ({ pins }: MapPinReveal) => pins.length * BETWEEN_PINS + BEFORE_THE_GOAL

/** Every pin, the farthest first, and then the flag; seen live they appear one after another. */
export function RevealedMap({
  reveal,
  showStates,
  live,
  className,
}: {
  reveal: MapPinReveal
  showStates: boolean
  /** The number of the reveal this device sees happen, to play it once. */
  live?: number
  className?: string
}) {
  const { pins } = reveal
  const farthestFirst = [...pins].reverse()
  const delay = live === undefined ? undefined : goalDelay(reveal)
  return (
    <div
      key={live}
      role="img"
      aria-label={`Deutschlandkarte: ${reveal.answer} und ${pins.length === 1 ? '1 Nadel' : `${pins.length} Nadeln`}`}
      className={className}
    >
      <GermanyMap showStates={showStates}>
        <Distances from={pins} to={reveal} delay={delay} />
        <Goal at={reveal} delay={delay} />
        {farthestFirst.map((pin, index) => (
          <Pin
            key={pin.nickname}
            at={pin}
            team={pin.team}
            rank={rankOf(pin, pins)}
            delay={live === undefined ? undefined : index * BETWEEN_PINS}
          />
        ))}
      </GermanyMap>
    </div>
  )
}
