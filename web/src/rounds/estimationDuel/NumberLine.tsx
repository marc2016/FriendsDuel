import type { CSSProperties } from 'react'
import type { EstimationDuelEstimate } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { isLogarithmic, MAX_LANES, placeOnAxis } from '@/rounds/estimationDuel/numberLineLayout'
import { shownNumber } from '@/rounds/estimationDuel/numbers'

const DROP_STEP_MS = 250
const ANSWER_ROW_EM = 3
const LANE_EM = 2.1

type Mark =
  | { kind: 'answer'; value: number }
  | { kind: 'estimate'; value: number; estimate: EstimationDuelEstimate }

type NumberLineProps = {
  answer: number
  unit: string | null
  estimates: EstimationDuelEstimate[]
  /** Set while the reveal is fresh: the marks drop one after the other, the answer last. */
  dropping?: number
  className?: string
}

/**
 * All estimates and the right number on one axis. The axis is logarithmic when the numbers span
 * more than a factor of 100, and marks close to each other go to separate lanes.
 */
export function NumberLine({ answer, unit, estimates, dropping, className }: NumberLineProps) {
  const marks: Mark[] = [
    ...estimates.map((estimate): Mark => ({ kind: 'estimate', value: estimate.value, estimate })),
    { kind: 'answer', value: answer },
  ]
  const placed = placeOnAxis(marks, (mark) => mark.value)
  const lanes = Math.min(MAX_LANES, Math.max(1, ...placed.map(({ lane }) => lane + 1)))
  const logarithmic = isLogarithmic(marks.map((mark) => mark.value))
  const estimateMarks = placed.filter(({ item }) => item.kind === 'estimate')
  return (
    <figure
      aria-label="Zahlenstrahl"
      data-scale={logarithmic ? 'logarithmic' : 'linear'}
      className={cn('relative w-full', className)}
      style={{ height: `${ANSWER_ROW_EM + 0.8 + lanes * LANE_EM}em` }}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 h-[0.25em] bg-foreground/50"
        style={{ top: `${ANSWER_ROW_EM}em` }}
      />
      <ol aria-label="Schätzungen und richtige Zahl" className="contents">
        {placed.map(({ item, at, lane }) => {
          const order =
            item.kind === 'answer'
              ? estimateMarks.length
              : estimateMarks.findIndex((placedMark) => placedMark.item === item)
          const drop: CSSProperties | undefined =
            dropping !== undefined
              ? ({ '--drop-delay': `${order * DROP_STEP_MS}ms` } as CSSProperties)
              : undefined
          const key = `${item.kind === 'answer' ? 'answer' : item.estimate.nickname}${dropping ?? ''}`
          return item.kind === 'answer' ? (
            <li
              key={key}
              data-testid="answer-mark"
              className={cn(
                'absolute top-0 flex w-max flex-col items-center',
                dropping !== undefined &&
                  'motion-safe:animate-pop motion-safe:[animation-delay:var(--drop-delay)] motion-safe:[animation-fill-mode:both]',
              )}
              style={{ left: `${at * 100}%`, translate: shift(at), ...drop }}
            >
              <span className="panel-lit rounded-[0.4em] px-[0.6em] py-[0.15em] font-display whitespace-nowrap text-gold">
                <span className="sr-only">Richtige Zahl: </span>
                {shownNumber(item.value, unit)}
                {unit && unit !== 'Jahr' ? ` ${unit}` : ''}
              </span>
              <span aria-hidden className="h-[0.9em] w-[0.25em] bg-gold" />
            </li>
          ) : (
            <li
              key={key}
              data-team={item.estimate.team}
              data-lane={lane}
              data-closest={item.estimate.closest}
              className={cn(
                'absolute flex w-max flex-col items-center',
                dropping !== undefined &&
                  'motion-safe:animate-pop motion-safe:[animation-delay:var(--drop-delay)] motion-safe:[animation-fill-mode:both]',
              )}
              style={{
                left: `${at * 100}%`,
                top: `${ANSWER_ROW_EM}em`,
                translate: shift(at),
                ...drop,
              }}
            >
              <span
                aria-hidden
                className="w-[0.15em] bg-foreground/60"
                style={{ height: `${0.6 + lane * LANE_EM}em` }}
              />
              <span
                className={cn(
                  'flex items-baseline gap-[0.4em] rounded-[0.4em] px-[0.5em] py-[0.1em] whitespace-nowrap',
                  item.estimate.closest ? 'panel-lit ring-[0.15em] ring-gold' : 'panel-quiet',
                )}
              >
                <span className={cn('font-semibold', TEAM_COLOURS[item.estimate.team].name)}>
                  {item.estimate.nickname}
                </span>
                <span className="sr-only">: </span>
                <span className="font-display">{shownNumber(item.value, unit)}</span>
              </span>
            </li>
          )
        })}
      </ol>
      {logarithmic && (
        <figcaption className="absolute top-0 right-0 text-[0.7em] text-muted-foreground">
          logarithmische Achse
        </figcaption>
      )}
    </figure>
  )
}

/** Keeps marks near the ends inside the line. */
function shift(at: number) {
  const anchor = at < 0.15 ? 0 : at > 0.85 ? 100 : 50
  return `-${anchor}% 0`
}
