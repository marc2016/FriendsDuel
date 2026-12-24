import type { BombReview, ConfettiBombView } from '@/generated/messages'
import { BombFrontPanel } from '@/rounds/confettiBomb/BombFrontPanel'
import { ManualPage } from '@/rounds/confettiBomb/ManualPage'
import {
  KIND_NAMES,
  outcomeLine,
  outcomeTitle,
  pointsLine,
} from '@/rounds/confettiBomb/confettiBombText'

/** Front, manual and solution side by side, so that everybody sees where it got stuck. */
export function BombReviewView({ view, review }: { view: ConfettiBombView; review: BombReview }) {
  return (
    <div className="flex flex-col items-center gap-[0.7em] text-center">
      <div aria-live="assertive">
        <p className="font-display text-[1.8em] leading-tight text-gold">{outcomeTitle(review)}</p>
        <p>{outcomeLine(view, review)}</p>
        <p className="text-gold">{pointsLine(view)}</p>
      </div>
      <div className="grid w-full items-center gap-[0.8em] md:grid-cols-2">
        <BombFrontPanel front={review.front} cutWire={review.wire} />
        <ManualPage page={review.page} howTo={false} />
      </div>
      <p>
        So ging Modul {review.module} ({KIND_NAMES[review.front.kind]}):{' '}
        <strong className="text-gold">{review.solution}</strong>
      </p>
    </div>
  )
}
