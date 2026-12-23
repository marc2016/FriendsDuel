import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { TabooView } from '@/generated/messages'
import type { ChoicesProps } from '@/rounds/roundTypes'

type Control = 'buttons' | 'hint'

const GO = 0
const RIGHT = 1
const SKIP = 2

/** What the explainer presses and types; a large screen has it in the bar at the bottom. */
export function TabooControls({ content, allowedActions, act, problem }: ChoicesProps) {
  const view = content as TabooView
  const [lastUsed, setLastUsed] = useState<Control | null>(null)
  const problemAt = (control: Control) => (lastUsed === control ? problem : undefined)
  const canSuggest = allowedActions.includes('SUGGEST') && view.role === 'EXPLAINER'
  const press = (choice: number) => {
    setLastUsed('buttons')
    act('SUGGEST', { choice })
  }
  const buttonsProblem = problemAt('buttons')
  return (
    <>
      {canSuggest && view.phase === 'READY' && (
        <Button size="lg" className="taboo-button" onClick={() => press(GO)}>
          Los
        </Button>
      )}
      {canSuggest && view.phase === 'EXPLAINING' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" className="taboo-button" onClick={() => press(RIGHT)}>
              Richtig
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="taboo-button"
              onClick={() => press(SKIP)}
            >
              Weiter
            </Button>
          </div>
          {view.explaining === 'TYPED' && (
            <div className="studio-bar-suggestion">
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
            </div>
          )}
        </>
      )}
      {(view.phase === 'READY' || view.phase === 'EXPLAINING') && buttonsProblem && (
        <Problem>{buttonsProblem}</Problem>
      )}
    </>
  )
}
