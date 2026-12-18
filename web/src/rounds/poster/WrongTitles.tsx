import type { PosterRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { usePosterShowMoment } from '@/rounds/poster/posterEffects'

// The wrong titles of this poster and who may not buzz again, small under the help.
export function WrongTitles({ view }: { view: PosterRoundView }) {
  const wrong = usePosterShowMoment('wrongTitle')
  const newest = view.wrongTitles.length - 1
  if (view.wrongTitles.length === 0 && view.lockedOut.length === 0) {
    return null
  }
  return (
    <div className="flex flex-col items-center gap-[1cqmin] text-center">
      {view.wrongTitles.length > 0 && (
        <ul aria-label="Falsche Titel" className="flex flex-wrap justify-center gap-[1cqmin]">
          {view.wrongTitles.map(({ player, text }, index) => (
            <li
              key={index === newest ? `newest-${wrong?.id}` : index}
              className={cn(
                'max-w-full rounded-full border-[0.3cqmin] border-team-red bg-ink/85 px-[2cqmin] py-[0.4cqmin] text-round-note font-semibold wrap-anywhere text-team-red-soft',
                index === newest && wrong && 'motion-safe:animate-pop',
              )}
            >
              {player}: <span className="line-through">„{text}“</span> – falsch
            </li>
          ))}
        </ul>
      )}
      {view.lockedOut.length > 0 && (
        <p className="text-round-label wrap-anywhere text-muted-foreground">
          Gesperrt: {view.lockedOut.join(', ')}
        </p>
      )}
    </div>
  )
}
