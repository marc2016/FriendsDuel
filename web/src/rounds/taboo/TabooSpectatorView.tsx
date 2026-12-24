import type { TabooView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { DoneCards } from '@/rounds/taboo/DoneCards'
import { Lines } from '@/rounds/taboo/Lines'
import { useLatestEffect } from '@/rounds/taboo/tabooEffects'
import { TEAM_NAMES, pointsText, roundPointsText } from '@/rounds/taboo/texts'

const LIST =
  'min-h-0 w-full overflow-hidden gap-[0.8cqmin] wide-wall:flex-row wide-wall:flex-wrap wide-wall:justify-center wide-wall:gap-[2cqmin]'
const ITEM = 'rounded-[1.2cqmin] px-[2cqmin] py-[0.5cqmin] text-round-line'

export function TabooSpectatorView({ content }: SpectatorViewProps) {
  const view = content as TabooView
  const cardDone = useLatestEffect('cardDone')
  if (view.turnCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[5cqmin]">
        Tabu braucht zwei Teams mit je mindestens 2 Spielern und Karten im Katalog.
      </p>
    )
  }
  const violation = cardDone?.effect.outcome === 'VIOLATION' ? cardDone : undefined
  const previous = view.previousTurn
  return (
    <div className="relative flex h-full w-full flex-col items-center gap-[1.6cqmin] overflow-hidden p-[2cqmin] wide-wall:justify-center wide-wall:gap-[4cqmin]">
      <p className="stage-caption text-round-caption font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        Zug {view.turnNumber} von {view.turnCount} · Diese Runde:{' '}
        {roundPointsText(view.roundPoints)}
      </p>
      <Headline view={view} />
      {view.phase === 'EXPLAINING' && (
        <>
          <div className="panel flex shrink-0 items-center gap-[2cqmin] rounded-[2cqmin] px-[3cqmin] py-[1cqmin] wide-wall:border-0 wide-wall:bg-transparent wide-wall:p-0 wide-wall:shadow-none">
            <span
              key={cardDone?.id ?? 'still'}
              className={cn(
                'show-number font-display text-[10cqmin] leading-none wide-wall:text-[14cqmin]',
                cardDone && 'motion-safe:animate-pop',
              )}
            >
              {view.turnPoints}
            </span>
            <span className="text-round-label font-semibold">Punkte in diesem Zug</span>
          </div>
          {view.explaining === 'TYPED' && <Lines lines={view.lines} className={cn('flex', LIST)} />}
          <DoneCards
            label="Erledigte Karten"
            cards={view.doneCards}
            fresh={cardDone ? view.doneCards.length - 1 : undefined}
            className={LIST}
            itemClassName={ITEM}
          />
        </>
      )}
      {previous && (view.phase === 'READY' || view.phase === 'CLOSING') && (
        <section
          aria-label="Voriger Zug"
          className="flex min-h-0 w-full flex-col items-center gap-[1cqmin]"
        >
          <h3 className="text-round-label font-bold wrap-anywhere">
            {view.phase === 'CLOSING' ? 'Letzter Zug' : 'Voriger Zug'}: {previous.explainer} für
            Team {TEAM_NAMES[previous.team]} – {pointsText(previous.points)}
          </h3>
          <DoneCards
            label="Karten des vorigen Zugs"
            cards={previous.cards}
            className={LIST}
            itemClassName={ITEM}
          />
        </section>
      )}
      {violation && (
        <div
          key={violation.id}
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="sticker rounded-[2cqmin] border-[1cqmin] border-destructive px-[4cqmin] py-[1cqmin] font-display text-[18cqmin] leading-none text-destructive uppercase motion-safe:animate-strike-flash motion-reduce:hidden">
            Tabu!
          </span>
        </div>
      )}
    </div>
  )
}

function Headline({ view }: { view: TabooView }) {
  if (view.phase === 'OVER') {
    return null
  }
  const text =
    view.phase === 'CLOSING'
      ? 'Alle Züge gespielt!'
      : view.phase === 'READY'
        ? `Gleich erklärt ${view.explainer} für Team ${TEAM_NAMES[view.team!]}`
        : `${view.explainer} erklärt für Team ${TEAM_NAMES[view.team!]}`
  return (
    <h2
      className={cn(
        'panel shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display text-[6cqmin] leading-[1.15] wide-wall:text-[9cqmin] wrap-anywhere text-foreground',
        view.team !== null && view.phase !== 'CLOSING' && TEAM_COLOURS[view.team].glass,
      )}
    >
      {text}
    </h2>
  )
}
