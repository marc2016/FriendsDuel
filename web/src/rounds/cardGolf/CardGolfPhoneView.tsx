import { useState } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import type { CardGolfView, GolfField, GolfHand } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { Balls } from '@/rounds/cardGolf/Balls'
import {
  averagesText,
  captionOf,
  cardHint,
  GROUND_RULES,
  resultText,
  strokesText,
} from '@/rounds/cardGolf/cardGolfText'
import { COURSE_RATIO, GROUND_NAMES, groundAt, placeOf } from '@/rounds/cardGolf/course'
import { Course } from '@/rounds/cardGolf/Course'
import { Hand } from '@/rounds/cardGolf/Hand'
import { Scorecard } from '@/rounds/cardGolf/Scorecard'
import { fieldSize } from '@/rounds/fieldSize'
import type { PhoneViewProps } from '@/rounds/roundTypes'

const FIELD = fieldSize(COURSE_RATIO, 2)
/** So many players fit below each other on a phone. */
const ONE_COLUMN = 4

export function CardGolfPhoneView({
  content,
  allowedActions,
  act,
  problem,
  teams = [],
}: PhoneViewProps) {
  const view = content as CardGolfView
  const { players, hand, par, holeNumber, result, mostStrokes } = view
  const self = teams.flatMap((team) => team.players).find((player) => player.self)?.nickname
  const own = players.find(({ nickname }) => nickname === self)
  const mayPlay = allowedActions.includes('ANSWER') && own !== undefined
  const [chosen, setChosen] = useChoice(hand, `${holeNumber} ${own?.strokes}`)
  const card = hand && chosen !== null ? hand.cards[chosen] : null

  return (
    <div
      style={FIELD}
      className="beside-the-field grid gap-x-3 gap-y-1 text-center md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:grid-rows-[1fr_auto_1fr] md:gap-x-8 md:gap-y-4"
    >
      <div className="flex items-baseline justify-between gap-2 sideways:flex-col sideways:items-center sideways:gap-0 md:col-start-2 md:block md:self-end">
        <p className="md:text-lg md:text-muted-foreground">
          {captionOf(view)} · Par {par}
        </p>
        <p className="font-semibold text-gold md:font-display md:text-4xl">
          {own ? strokesText(own.strokes) : 'Du schaust zu'}
        </p>
      </div>
      <div className="self-center md:col-start-1 md:row-span-3 md:row-start-1">
        <div data-stage-spot="field" className="studio-field golf-field mx-auto" style={FIELD}>
          <Course key={holeNumber} view={view}>
            <Balls players={players} self={self} />
            {mayPlay && card && chosen !== null && (
              <Targets
                view={view}
                from={own.ball}
                reaches={card.reaches}
                onPlay={({ column, row }) => {
                  setChosen(null)
                  act('ANSWER', { text: `${chosen} ${column} ${row}` })
                }}
              />
            )}
          </Course>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 md:col-start-2 md:gap-3">
        <p aria-live="polite" className="font-semibold text-balance md:text-2xl">
          {result ? (
            <span className="text-gold">{resultText(result)}</span>
          ) : own?.state === 'HOLED' ? (
            'Eingelocht! Die anderen spielen noch.'
          ) : own?.state === 'PICKED_UP' ? (
            `Nach ${mostStrokes} Schlägen ist Schluss. Die anderen spielen noch.`
          ) : own && card ? (
            cardHint(card.number, groundAt(view, own.ball))
          ) : own ? (
            <>
              {GROUND_NAMES[groundAt(view, own.ball)]}: {GROUND_RULES[groundAt(view, own.ball)]}
            </>
          ) : null}
        </p>
        {result && <p className="text-sm md:text-lg">{averagesText(result)}</p>}
        <Scorecard
          players={players}
          par={par}
          self={self}
          sorted={result !== null}
          className={cn(
            'md:text-lg',
            !result && 'max-md:hidden',
            players.length > ONE_COLUMN &&
              'max-md:grid max-md:grid-cols-2 max-md:text-sm sideways:grid-cols-1',
          )}
        />
      </div>
      {hand && !result && (
        <InBar>
          <Hand
            hand={hand}
            chosen={mayPlay ? chosen : null}
            onChoose={mayPlay ? (place) => setChosen(place === chosen ? null : place) : undefined}
          />
          {problem && <Problem>{problem}</Problem>}
        </InBar>
      )}
    </div>
  )
}

/** The chosen card, forgotten with every stroke. The last card of a hand needs no choice. */
function useChoice(hand: GolfHand | null, stroke: string) {
  const [choice, setChoice] = useState<{ stroke: string; place: number | null }>()
  const held = hand ? hand.cards.flatMap(({ number }, place) => (number === 0 ? [] : [place])) : []
  const place = choice?.stroke === stroke ? choice.place : held.length === 1 ? held[0] : null
  return [place, (next: number | null) => setChoice({ stroke, place: next })] as const
}

/** The fields the chosen card reaches. A nudge by one field is shown smaller. */
function Targets({
  view,
  from,
  reaches,
  onPlay,
}: {
  view: CardGolfView
  from: GolfField
  reaches: GolfField[]
  onPlay: (field: GolfField) => void
}) {
  return reaches.map((field) => {
    const { column, row } = field
    const near = Math.max(Math.abs(column - from.column), Math.abs(row - from.row)) === 1
    const inCup = column === view.cup.column && row === view.cup.row
    return (
      <button
        key={`${column} ${row}`}
        type="button"
        aria-label={`${inCup ? 'Ins Loch' : GROUND_NAMES[groundAt(view, field)]}, Spalte ${column + 1}, Reihe ${row + 1}`}
        className={cn('golf-target', near && !inCup && 'golf-target-near')}
        style={placeOf(field)}
        onClick={() => onPlay(field)}
      />
    )
  })
}
