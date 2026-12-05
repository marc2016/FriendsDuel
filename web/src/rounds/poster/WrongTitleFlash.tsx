import { usePlayingShowMoment } from '@/connection/showMoments'
import type { PosterTitleWrong } from '@/generated/messages'
import { isPosterEffect } from '@/rounds/poster/posterEffects'
import { Cross } from '@/rounds/show/Cross'

const SHOWN_MILLIS = 1300

export function WrongTitleFlash() {
  const playing = usePlayingShowMoment(isPosterEffect('wrongTitle'), SHOWN_MILLIS)
  if (playing?.moment.type !== 'roundEffect') {
    return null
  }
  const { player, text } = playing.moment.effect as PosterTitleWrong
  return (
    <div
      key={playing.id}
      aria-hidden
      data-testid="wrong-title-flash"
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-[2cqmin] rounded-[3cqmin] bg-[radial-gradient(ellipse_at_center,rgb(255_59_59/0.35),rgb(10_15_46/0.6)_70%)] p-[4cqmin] motion-reduce:hidden motion-safe:animate-strike-flash"
    >
      <span className="size-[min(36cqmin,30cqw)] text-team-red drop-shadow-[0_0_3cqmin_rgb(255_59_59/0.9)]">
        <Cross outlined />
      </span>
      <p className="flex max-w-full flex-col items-center rounded-[2cqmin] border-[0.4cqmin] border-team-red bg-ink/90 px-[4cqmin] py-[1.2cqmin] text-center shadow-[0_0_3cqmin_rgb(255_59_59/0.5)]">
        <span className="text-[2.6cqmin] font-semibold tracking-[0.2em] text-team-red-soft uppercase">
          {player}
        </span>
        <span className="font-display text-[6.5cqmin] leading-[1.25] tracking-wide wrap-anywhere text-white line-through decoration-team-red decoration-[0.7cqmin]">
          „{text}“
        </span>
      </p>
    </div>
  )
}
