import type { SignalAt } from '@/rounds/roundTypes'
import { clockText } from '@/rounds/confettiBomb/confettiBombText'
import { useCountdown } from '@/rounds/confettiBomb/useCountdown'

/** The clock as text; the platform's time bar already tells it to screen readers. */
export function BombClock({ end }: { end: SignalAt }) {
  const seconds = useCountdown(end)
  return (
    <span aria-hidden="true" data-testid="bomb-clock" className="tabular-nums">
      {seconds === null ? '-:--' : clockText(seconds)}
    </span>
  )
}
