import { useEffect, useState } from 'react'
import type { SuspenseView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

type UncoveredAnswersProps = {
  suspense: SuspenseView
  /** Whose answers they are, for screen readers. */
  label: string
  /** How an answer is written, such as a number with its unit. */
  shown?: (text: string) => string
  /** The letters of the wall of the television instead of those of the own screen. */
  large?: boolean
}

/** The answers of all players before the result, uncovered one after the other. */
export function UncoveredAnswers({
  suspense,
  label,
  shown = (text) => text,
  large = false,
}: UncoveredAnswersProps) {
  const uncovered = useUncovered(suspense)
  return (
    <ol
      aria-label={label}
      data-many={suspense.answers.length > 4 || undefined}
      className={cn(
        'uncovered-answers',
        large &&
          'uncovered-answers-large text-[4cqmin] wide-wall:text-[max(1rem,var(--studio-pixel)*9.6)] wide-wall:leading-tight',
      )}
    >
      {suspense.answers.map(({ nickname, team, text }, index) => {
        const open = index < uncovered
        return (
          <li
            key={nickname}
            data-team={team}
            className={cn(
              'flex min-w-0 items-baseline justify-between gap-[0.6em] rounded-[0.4em] px-[0.6em] py-[0.25em]',
              open ? 'panel-lit motion-safe:animate-pop' : 'panel-quiet',
            )}
          >
            <span className={cn('min-w-0 truncate font-semibold', TEAM_COLOURS[team].name)}>
              {nickname}
            </span>
            <span className="min-w-0 truncate font-display">
              {open ? (
                shown(text)
              ) : (
                <>
                  <span aria-hidden="true">?</span>
                  <span className="sr-only">noch verdeckt</span>
                </>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function useUncovered({ answers, millisPerAnswer }: SuspenseView) {
  const [uncovered, setUncovered] = useState(1)
  const allOpen = uncovered >= answers.length
  useEffect(() => {
    if (allOpen) return
    const next = setInterval(() => setUncovered((count) => count + 1), millisPerAnswer)
    return () => clearInterval(next)
  }, [allOpen, millisPerAnswer])
  return uncovered
}
