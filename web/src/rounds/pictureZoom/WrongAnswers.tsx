import type { PictureZoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { usePictureZoomMoment } from '@/rounds/pictureZoom/pictureZoomEffects'

/** The wrong answers of this picture, marked wrong or too general, and who may not buzz again. */
export function WrongAnswers({ view, className }: { view: PictureZoomView; className?: string }) {
  const wrong = usePictureZoomMoment('wrongAnswer')
  const newest = view.wrongAnswers.length - 1
  if (view.wrongAnswers.length === 0 && view.lockedOut.length === 0) {
    return null
  }
  return (
    <div className={cn('flex flex-col items-center gap-[0.5em] text-center', className)}>
      {view.wrongAnswers.length > 0 && (
        <ul aria-label="Falsche Antworten" className="flex flex-wrap justify-center gap-[0.5em]">
          {view.wrongAnswers.map(({ player, text, tooGeneral }, index) => (
            <li
              key={index === newest ? `newest-${wrong?.id}` : index}
              className={cn(
                'max-w-full rounded-full border-2 border-team-red bg-ink/85 px-[0.8em] py-[0.15em] font-semibold wrap-anywhere text-team-red-soft',
                index === newest && wrong && 'motion-safe:animate-pop',
              )}
            >
              {player}: <span className="line-through">„{text}“</span> –{' '}
              {tooGeneral ? 'zu allgemein' : 'falsch'}
            </li>
          ))}
        </ul>
      )}
      {view.lockedOut.length > 0 && (
        <p className="wrap-anywhere text-muted-foreground">Gesperrt: {view.lockedOut.join(', ')}</p>
      )}
    </div>
  )
}
