import { useLatestShowMoment } from '@/connection/showMoments'
import type { ConfettiBombEffectUnion } from '@/generated/messages'

/** What just happened, until the next change. */
export function News() {
  const moment = useLatestShowMoment(
    (each) => each.type === 'roundEffect' && each.roundType === 'confettiBomb',
  )
  if (moment?.moment.type !== 'roundEffect') return null
  const effect = moment.moment.effect as ConfettiBombEffectUnion
  if (effect.type === 'faultMade') {
    return (
      <p
        key={moment.id}
        role="status"
        className="text-center text-bomb-red motion-safe:animate-pop"
      >
        Falsch! {effect.seconds} Sekunden weniger.
      </p>
    )
  }
  if (effect.type === 'moduleSolved') {
    return (
      <p
        key={moment.id}
        role="status"
        className="text-center text-bomb-green motion-safe:animate-pop"
      >
        Modul {effect.module} entschärft!
      </p>
    )
  }
  return null
}
