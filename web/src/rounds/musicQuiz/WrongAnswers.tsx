import type { MusicQuizView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLatestMusicEffect } from '@/rounds/musicQuiz/musicQuizEffects'

/**
 * The wrong answers of this song, each with who typed it; an empty one means the time ran out, and
 * the one the room admin accepted counts as right.
 */
export function WrongAnswers({
  view,
  accepted = null,
  className,
}: {
  view: MusicQuizView
  accepted?: number | null
  className?: string
}) {
  const wrong = useLatestMusicEffect('wrongAnswer')
  const newest = view.wrongAnswers.length - 1
  if (view.wrongAnswers.length === 0) {
    return null
  }
  return (
    <ul
      aria-label="Falsche Antworten"
      className={cn('flex flex-wrap justify-center gap-[0.4em]', className)}
    >
      {view.wrongAnswers.map(({ player, team, text }, index) => (
        <li
          key={index === newest ? `newest-${wrong?.id}` : index}
          className={cn(
            'max-w-full border-[0.15em] bg-ink/85 px-[0.6em] py-[0.1em] font-semibold wrap-anywhere',
            team === 'RED'
              ? 'border-team-red text-team-red-soft'
              : 'border-team-blue text-team-blue-soft',
            index === newest && wrong && 'motion-safe:animate-pop',
          )}
        >
          {text === null ? (
            <>{player}: Zeit abgelaufen</>
          ) : index === accepted ? (
            <>
              {player}: „{text}“ – anerkannt
            </>
          ) : (
            <>
              {player}: <span className="line-through">„{text}“</span> – falsch
            </>
          )}
        </li>
      ))}
    </ul>
  )
}
