import type { DrawingGuessView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { useLatestEffect } from '@/rounds/drawingGuess/drawingEffects'

type GuessHistoryProps = {
  view: DrawingGuessView
  /** Only the latest guesses, so the list fits on a phone. */
  latest?: number
  className?: string
}

/** The guesses of the picture that were not right; a near one without its text. */
export function GuessHistory({ view, latest, className }: GuessHistoryProps) {
  const guessed = useLatestEffect('guessed')
  const shown = latest === undefined ? view.guesses : view.guesses.slice(-latest)
  if (shown.length === 0) {
    return <p className={cn('text-muted-foreground', className)}>Noch keine Tipps.</p>
  }
  return (
    <ol aria-label="Tipps" className={cn('flex flex-col gap-[0.3em]', className)}>
      {shown.map((guess, index) => {
        const isNew = guessed !== undefined && index === shown.length - 1
        return (
          <li
            key={`${view.guesses.length - shown.length + index}`}
            data-team={guess.team}
            className={cn(
              'panel-quiet flex flex-wrap items-baseline gap-x-[0.4em] px-[0.6em] py-[0.2em] wrap-anywhere',
              isNew && 'motion-safe:animate-pop',
            )}
          >
            <span className={cn('font-extrabold', TEAM_COLOURS[guess.team].name)}>
              {guess.player}
            </span>
            {guess.near ? (
              <span className="text-[var(--gold)] italic">ist nah dran</span>
            ) : (
              <span>{guess.text}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
