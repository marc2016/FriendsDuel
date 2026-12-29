import { Fragment, type CSSProperties } from 'react'
import type { BluffGamePlayer, BluffGameRevealedAnswer, BluffGameView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

type BallotProps = {
  view: BluffGameView
  /** Called with the number of a chosen answer; without it the answers are shown, not offered. */
  onChoose?: (number: number) => void
  className?: string
  columns?: 1 | 2 | 3
  /** On the own screen a phone has one column, a large screen as many as the answers need. */
  ownScreen?: boolean
  /** The key of the latest reveal step, to let what it uncovers pop. */
  popKey?: string | number
  style?: CSSProperties
}

/** The answers of the vote: as buttons on a phone that may vote, else as numbered cards. */
export function Ballot({
  view,
  onChoose,
  className,
  columns = 1,
  ownScreen = false,
  popKey,
  style,
}: BallotProps) {
  const reveal = view.reveal
  return (
    <ol
      aria-label="Antworten"
      className={cn(
        'grid gap-[0.5em]',
        columns === 2 && 'grid-cols-2',
        columns === 3 && 'grid-cols-3',
        ownScreen && 'two-columns-on-phones',
        ownScreen && (view.ballot.length > 6 ? 'md:grid-cols-3' : 'md:grid-cols-2'),
        className,
      )}
      style={style}
    >
      {view.ballot.map((answer) => {
        const revealed = reveal?.answers.find((shown) => shown.number === answer.number)
        const chosen = view.ownVote === answer.number
        const isTruth = revealed?.kind === 'truth'
        const card = (
          <>
            <span className="flex items-baseline gap-[0.5em] max-md:flex-wrap">
              <span
                aria-hidden
                className="show-number shrink-0 font-display text-[1.1em] leading-none text-gold"
              >
                {answer.number}
              </span>
              <span className="min-w-0 flex-1 font-semibold wrap-anywhere max-md:min-w-[70%]">
                {answer.text}
              </span>
              {answer.own && (
                <span className="shrink-0 text-[0.75em] opacity-80">Deine Antwort</span>
              )}
              {chosen && !answer.own && (
                <span className="shrink-0 text-[0.75em] text-gold">Deine Wahl</span>
              )}
              {isTruth && (
                <span className="shrink-0 font-display text-[0.9em] tracking-wide text-gold uppercase">
                  Wahr!
                </span>
              )}
            </span>
            {revealed && <RevealedLines answer={revealed} popKey={popKey} />}
          </>
        )
        const look = cn(
          'flex w-full min-w-0 flex-col gap-[0.3em] rounded-[0.5em] px-[0.75em] py-[0.45em] text-left',
          isTruth || chosen ? 'panel-lit' : 'panel-quiet',
          isTruth && 'motion-safe:animate-pop',
        )
        return (
          <li
            key={answer.number}
            data-stage-spot={onChoose && `answer-${answer.number}`}
            className="min-w-0"
          >
            {onChoose && !answer.own ? (
              <button
                type="button"
                className={cn(look, 'cursor-pointer')}
                onClick={() => onChoose(answer.number)}
              >
                {card}
              </button>
            ) : (
              <div
                className={cn(look, answer.own && onChoose && 'opacity-60')}
                aria-disabled={answer.own || undefined}
              >
                {card}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function RevealedLines({
  answer,
  popKey,
}: {
  answer: BluffGameRevealedAnswer
  popKey?: string | number
}) {
  return (
    <span className="flex flex-col gap-[0.2em] text-[0.8em]">
      <span>
        <span className="opacity-80">Gewählt:</span>{' '}
        {answer.voters.length === 0 ? (
          <span className="opacity-80">niemand</span>
        ) : (
          <Names players={answer.voters} />
        )}
      </span>
      {answer.kind !== null && (
        <span
          key={`${popKey}-${answer.kind}`}
          className="flex items-baseline gap-[0.5em] motion-safe:animate-pop"
        >
          <span className="min-w-0 flex-1">
            {answer.kind === 'decoy' && (
              <span className="italic opacity-80">Köder aus dem Katalog</span>
            )}
            {answer.kind === 'truth' && <span className="text-gold">Die richtige Antwort</span>}
            {answer.kind === 'bluff' && answer.authors && (
              <>
                <span className="opacity-80">Erfunden von</span> <Names players={answer.authors} />
              </>
            )}
          </span>
          {answer.points !== null && answer.points > 0 && (
            <span className="show-number shrink-0 font-display text-gold">+{answer.points}</span>
          )}
        </span>
      )}
    </span>
  )
}

function Names({ players }: { players: BluffGamePlayer[] }) {
  return players.map(({ nickname, team }, index) => (
    <Fragment key={nickname}>
      {index > 0 && ', '}
      <span data-team={team} className={cn('font-semibold', TEAM_COLOURS[team].name)}>
        {nickname}
      </span>
    </Fragment>
  ))
}
