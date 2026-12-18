import { usePlayingShowMoment } from '@/connection/showMoments'
import type { MajorityGameMerged } from '@/generated/messages'
import { isMajorityGameEffect } from '@/rounds/majorityGame/majorityEffects'

const SHOWN_MILLIS = 2500

export function MergedFlash() {
  const playing = usePlayingShowMoment(isMajorityGameEffect('merged'), SHOWN_MILLIS)
  if (playing?.moment.type !== 'roundEffect') {
    return null
  }
  const { absorbed, into } = playing.moment.effect as MajorityGameMerged
  return (
    <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-[4cqmin]">
      <p
        key={playing.id}
        className="frame max-w-full rounded-[2cqmin] bg-gold px-[4cqmin] py-[2cqmin] text-center font-display text-[5cqmin] leading-tight wrap-anywhere text-ink shadow-glow motion-safe:animate-pop"
      >
        „{absorbed}“ gehört zu „{into}“
      </p>
    </div>
  )
}
