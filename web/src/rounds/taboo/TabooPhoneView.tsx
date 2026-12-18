import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { TabooView } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { CardFace } from '@/rounds/taboo/CardFace'
import { DoneCards } from '@/rounds/taboo/DoneCards'
import { Lines } from '@/rounds/taboo/Lines'
import { PreviousTurn } from '@/rounds/taboo/PreviousTurn'
import { TEAM_NAMES, roundPointsText } from '@/rounds/taboo/texts'

type Control = 'buttons' | 'hint'

const GO = 0
const RIGHT = 1
const SKIP = 2

export function TabooPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as TabooView
  const [lastUsed, setLastUsed] = useState<Control | null>(null)
  const problemAt = (control: Control) => (lastUsed === control ? problem : undefined)
  const canSuggest = allowedActions.includes('SUGGEST')
  const press = (choice: number) => {
    setLastUsed('buttons')
    act('SUGGEST', { choice })
  }
  if (view.turnCount === 0) {
    return <p>Tabu braucht zwei Teams mit je mindestens 2 Spielern und Karten im Katalog.</p>
  }
  const team = view.team === null ? null : TEAM_NAMES[view.team]
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[0.875em] text-muted-foreground">
        Zug {view.turnNumber} von {view.turnCount}
        {team !== null && ` · Team ${team}`}
      </p>
      {view.phase === 'READY' && (
        <>
          <p className="text-[1.25em] font-extrabold wrap-anywhere">
            {view.role === 'EXPLAINER'
              ? `Du erklärst gleich für Team ${team}.`
              : `${view.explainer} erklärt gleich für Team ${team}.`}
          </p>
          {view.role === 'EXPLAINER' && canSuggest && (
            <Button size="lg" className="h-14 text-[1.25em]" onClick={() => press(GO)}>
              Los
            </Button>
          )}
          {view.role === 'GUARDIAN' && (
            <p>Ihr wacht: Ihr seht die Karten und buzzert bei einem Verstoß.</p>
          )}
          {view.role === 'GUESSER' && <p>Ihr ratet: Hört gut zu!</p>}
        </>
      )}
      {view.phase === 'EXPLAINING' && (
        <>
          {view.role !== 'EXPLAINER' && (
            <p className="text-[1.25em] font-extrabold wrap-anywhere">{view.explainer} erklärt</p>
          )}
          {view.card && <CardFace card={view.card} />}
          {view.role === 'EXPLAINER' && canSuggest && (
            <div className="grid grid-cols-2 gap-2">
              <Button size="lg" className="h-14 text-[1.25em]" onClick={() => press(RIGHT)}>
                Richtig
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="h-14 text-[1.25em]"
                onClick={() => press(SKIP)}
              >
                Weiter
              </Button>
            </div>
          )}
          {view.role === 'GUARDIAN' && (
            <p className="font-semibold">Fällt ein verbotenes Wort? Dann buzzern!</p>
          )}
          {view.role === 'GUESSER' && (
            <p className="font-semibold">
              {view.explaining === 'TYPED'
                ? 'Tippt eure Tipps unten ein.'
                : 'Ruft die Lösung laut!'}
            </p>
          )}
          {view.role === 'EXPLAINER' && view.explaining === 'TYPED' && canSuggest && (
            <AnswerField
              label="Hinweis"
              placeholder="Dein Hinweis"
              maxLength={100}
              submitLabel="Senden"
              view={view}
              onSubmit={(text) => {
                setLastUsed('hint')
                act('SUGGEST', { text })
              }}
              problem={problemAt('hint')}
            />
          )}
          {problemAt('buttons') && <Problem>{problemAt('buttons')!}</Problem>}
          {view.explaining === 'TYPED' && <Lines lines={view.lines} />}
          <p className="panel-quiet rounded-lg px-[0.75em] py-[0.25em] font-semibold">
            Punkte dieses Zugs: {view.turnPoints}
          </p>
          <DoneCards label="Erledigte Karten" cards={view.doneCards} />
        </>
      )}
      {view.phase === 'READY' && problemAt('buttons') && <Problem>{problemAt('buttons')!}</Problem>}
      {view.previousTurn && <PreviousTurn turn={view.previousTurn} />}
      <p className="text-[0.875em] text-muted-foreground">
        Diese Runde: {roundPointsText(view.roundPoints)}
        {view.phase === 'EXPLAINING' && ` · noch ${view.cardsLeft} Karten`}
      </p>
    </div>
  )
}
