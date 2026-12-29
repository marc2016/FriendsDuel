import type { TabooView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useWideScreen } from '@/lib/useWideScreen'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CardFace } from '@/rounds/taboo/CardFace'
import { DoneCards } from '@/rounds/taboo/DoneCards'
import { Lines } from '@/rounds/taboo/Lines'
import { PreviousTurn } from '@/rounds/taboo/PreviousTurn'
import { TabooControls } from '@/rounds/taboo/TabooControls'
import { TEAM_NAMES, roundPointsText } from '@/rounds/taboo/texts'

export function TabooPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as TabooView
  const wide = useWideScreen()
  if (view.turnCount === 0) {
    return <p>Tabu braucht zwei Teams mit je mindestens 2 Spielern und Karten im Katalog.</p>
  }
  const team = view.team === null ? null : TEAM_NAMES[view.team]
  const controls = !wide && (
    <TabooControls content={content} allowedActions={allowedActions} act={act} problem={problem} />
  )
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 text-center md:gap-2">
      {view.phase === 'READY' && (
        <>
          <p className="text-xl leading-tight font-bold wrap-anywhere md:text-3xl">
            {view.role === 'EXPLAINER'
              ? `Du erklärst gleich für Team ${team}.`
              : `${view.explainer} erklärt gleich für Team ${team}.`}
          </p>
          {controls}
          {view.role === 'GUARDIAN' && (
            <p>Ihr wacht: Ihr seht die Karten und buzzert bei einem Verstoß.</p>
          )}
          {view.role === 'GUESSER' && <p>Ihr ratet: Hört gut zu!</p>}
        </>
      )}
      {view.phase === 'EXPLAINING' && (
        <>
          {view.role !== 'EXPLAINER' && (
            <p className="text-xl leading-tight font-bold wrap-anywhere">
              {view.explainer} erklärt für Team {team}
            </p>
          )}
          {view.card && <CardFace card={view.card} />}
          {controls}
          {view.role === 'GUARDIAN' && <p>Verbotenes Wort oder Teil des Begriffs? Dann buzzern!</p>}
          {view.role === 'GUESSER' && (
            <p>
              {view.explaining === 'TYPED'
                ? 'Tippt eure Tipps unten ein.'
                : 'Ruft die Lösung laut!'}
            </p>
          )}
          {view.explaining === 'TYPED' && (
            <Lines
              lines={view.lines}
              className={cn(view.card && 'few-on-tight-phones', IN_A_ROW_ON_LARGE_SCREENS)}
            />
          )}
          <DoneCards
            label="Erledigte Karten"
            cards={view.doneCards}
            className={cn('last-on-tight-phones', IN_A_ROW_ON_LARGE_SCREENS)}
          />
        </>
      )}
      {view.previousTurn && <PreviousTurn turn={view.previousTurn} />}
      <div className="flex flex-col gap-1 sideways:flex-row sideways:justify-center sideways:gap-4 md:flex-row md:items-baseline md:justify-center md:gap-6">
        {view.phase === 'EXPLAINING' && (
          <p className="text-gold">Punkte dieses Zugs: {view.turnPoints}</p>
        )}
        <p className="text-sm text-muted-foreground">
          Diese Runde: {roundPointsText(view.roundPoints)}
          {view.phase === 'EXPLAINING' && ` · noch ${view.cardsLeft} Karten`}
        </p>
      </div>
    </div>
  )
}

// In a row they take many lines, so only the latest stay, and the desks below keep their place.
const IN_A_ROW_ON_LARGE_SCREENS =
  'latest-on-phones md:flex-row md:flex-wrap md:justify-center md:[&>li:not(:nth-last-child(-n+8))]:hidden'
