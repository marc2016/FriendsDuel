import type { QuizCakeView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const LETTERS = ['A', 'B', 'C', 'D']

type AnswerOptionsProps = {
  view: QuizCakeView
  /** Called with the number of the tapped answer; without it the answers are only shown. */
  onChoose?: (option: number) => void
  className?: string
}

/** The four answers; at the reveal the right one is lit, and each names who took it. */
export function AnswerOptions({ view, onChoose, className }: AnswerOptionsProps) {
  const { options, picks, reveal, me } = view
  return (
    <ol aria-label="Antworten" className={cn('grid gap-[0.4em]', className)}>
      {options.map((option, number) => {
        const right = reveal?.right === number
        const takers = picks.filter((pick) => pick.option === number)
        const own = takers.some(({ nickname }) => nickname === me)
        const look = cn(
          'flex h-full w-full min-w-0 flex-col justify-center gap-[0.15em] px-[0.6em] py-[0.35em] text-left',
          right || (own && !reveal) ? 'panel-lit' : 'panel-quiet',
          right && 'motion-safe:animate-pop',
          reveal && !right && 'opacity-70',
        )
        const card = (
          <>
            <span className="flex items-baseline gap-[0.5em]">
              <span aria-hidden className="shrink-0 font-display leading-none text-gold">
                {LETTERS[number]}
              </span>
              <span className="min-w-0 flex-1 leading-tight font-semibold wrap-anywhere">
                {option}
              </span>
            </span>
            {(right || takers.length > 0) && (
              <span className="text-[0.7em] leading-tight">
                {right && <strong className="text-gold">Richtig! </strong>}
                {takers.map(({ nickname, team }, index) => (
                  <span key={nickname} data-team={team} className={TEAM_COLOURS[team].name}>
                    {index > 0 && ', '}
                    {nickname}
                  </span>
                ))}
              </span>
            )}
          </>
        )
        return (
          <li key={option} data-stage-spot={onChoose && `option-${number}`} className="min-w-0">
            {onChoose ? (
              <button
                type="button"
                className={cn(look, 'min-h-11 cursor-pointer')}
                onClick={() => onChoose(number)}
              >
                {card}
              </button>
            ) : (
              <div className={look}>{card}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
