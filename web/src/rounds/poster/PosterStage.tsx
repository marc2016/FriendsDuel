import type { PosterRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { posterName } from '@/rounds/poster/names'
import { usePosterShowMoment } from '@/rounds/poster/posterEffects'
import { PosterImage } from '@/rounds/poster/PosterImage'

type Outcome = 'solved' | 'unsolved' | undefined

function outcomeOf({ solution }: PosterRoundView): Outcome {
  if (!solution) {
    return undefined
  }
  return solution.solvedBy ? 'solved' : 'unsolved'
}

// The poster in a gold frame on the stage. Solved live, it snaps sharp with a short flash.
export function PosterFrame({ view }: { view: PosterRoundView }) {
  const solved = usePosterShowMoment('solved')
  const outcome = outcomeOf(view)
  const snapping = outcome === 'solved' && solved !== undefined
  return (
    <div
      data-testid="poster-frame"
      data-outcome={outcome}
      className={cn(
        'relative aspect-[2/3] h-full max-w-[48cqw] shrink-0 overflow-hidden rounded-[1.6cqmin] border-[0.5cqmin] bg-ink',
        outcome === 'unsolved'
          ? 'border-white/25 shadow-[0_0.7cqmin_0_var(--ink)]'
          : 'border-gold shadow-[0_0_4cqmin_rgb(255_200_61/0.45),inset_0_0_2cqmin_rgb(255_200_61/0.25),0_0.7cqmin_0_var(--ink)]',
        snapping && 'motion-safe:animate-poster-snap',
      )}
    >
      {view.imageUrl && (
        <PosterImage
          url={view.imageUrl}
          name={posterName(view)}
          className={cn(
            'h-full w-full object-cover',
            outcome === 'unsolved' && 'brightness-75 grayscale-[0.7]',
          )}
        />
      )}
      {snapping && (
        <div
          key={solved.id}
          aria-hidden
          data-testid="poster-flash"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,white,rgb(255_200_61/0.6)_70%)] opacity-0 motion-reduce:hidden motion-safe:animate-poster-flash"
        />
      )}
    </div>
  )
}

// The title, big across the bottom of the stage once the round reveals it.
export function PosterTitle({ view }: { view: PosterRoundView }) {
  const resolved = usePosterShowMoment('solved', 'unsolved')
  const outcome = outcomeOf(view)
  if (!view.solution || !outcome) {
    return null
  }
  const { title, originalTitle } = view.solution
  return (
    <div className="pointer-events-none absolute inset-x-[3cqmin] bottom-[2cqmin] z-10 flex justify-center [perspective:150cqmin]">
      <div
        key={resolved?.id ?? 'still'}
        data-outcome={outcome}
        className={cn(
          'max-w-full rounded-[2cqmin] border-[0.5cqmin] px-[4cqmin] py-[1.4cqmin] text-center',
          outcome === 'solved'
            ? 'border-gold bg-ink/95 text-white shadow-[0_0_5cqmin_rgb(255_200_61/0.55),0_0.8cqmin_0_var(--ink)]'
            : 'border-white/20 bg-[linear-gradient(#3a4066,#242944)] text-white/70 shadow-[0_0.8cqmin_0_var(--ink)]',
          resolved &&
            (outcome === 'solved' ? 'motion-safe:animate-flip-in' : 'motion-safe:animate-sad-in'),
        )}
      >
        <h2
          className={cn(
            'line-clamp-2 font-display text-[8cqmin] leading-[1.15] tracking-wide wrap-anywhere',
            outcome === 'solved' && 'text-gold [text-shadow:0_0_2.5cqmin_rgb(255_200_61/0.5)]',
          )}
        >
          {title}
        </h2>
        {originalTitle !== title && (
          <p className="truncate text-[3cqmin] font-semibold opacity-80">{originalTitle}</p>
        )}
      </div>
    </div>
  )
}
