import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import type { RoundAction, SurveyBoardView } from '@/generated/messages'
import type { Act, PhoneViewProps } from '@/rounds/roundTypes'
import { AcceptAnswer } from '@/rounds/surveyBoard/AcceptAnswer'
import { Scene } from '@/rounds/surveyBoard/Scene'
import { Suggestions } from '@/rounds/surveyBoard/Suggestions'

export function SurveyBoardPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as SurveyBoardView
  const [lastActed, setLastActed] = useState<RoundAction>('SUGGEST')
  const actVia: Act = (action, input) => {
    setLastActed(action)
    act(action, input)
  }
  return (
    <div className="@container flex flex-col gap-3">
      <Scene view={view} />
      {allowedActions.includes('ACCEPT_ANSWER') && view.correction && (
        <AcceptAnswer
          correction={view.correction}
          onAccept={(position) => actVia('ACCEPT_ANSWER', { choice: position })}
          problem={lastActed === 'ACCEPT_ANSWER' ? problem : undefined}
        />
      )}
      {view.suggestions.length > 0 && <Suggestions suggestions={view.suggestions} />}
      {allowedActions.includes('SUGGEST') && (
        <AnswerField
          label="Vorschlag"
          placeholder="Vorschlag eingeben"
          maxLength={140}
          submitLabel="Vorschlagen"
          view={content}
          onSubmit={(text) => actVia('SUGGEST', { text })}
          problem={lastActed === 'SUGGEST' ? problem : undefined}
        />
      )}
    </div>
  )
}
