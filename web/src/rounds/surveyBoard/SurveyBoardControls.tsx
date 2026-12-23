import { useState } from 'react'
import { AnswerField } from '@/components/AnswerField'
import type { RoundAction, SurveyBoardCorrection, SurveyBoardView } from '@/generated/messages'
import type { Act, ChoicesProps } from '@/rounds/roundTypes'
import { AcceptAnswer } from '@/rounds/surveyBoard/AcceptAnswer'

/**
 * What a player does besides buzzing and answering: the room admin accepts an answer after all, the
 * team proposes answers to the player at turn. A large screen has it in the bar at the bottom.
 */
export function SurveyBoardControls({ content, allowedActions, act, problem }: ChoicesProps) {
  const { correction } = content as SurveyBoardView
  const [lastActed, setLastActed] = useState<RoundAction>('SUGGEST')
  const [acceptedFor, setAcceptedFor] = useState<string>()
  const correctionId = correction ? correctionIdOf(correction) : undefined
  const actVia: Act = (action, input) => {
    setLastActed(action)
    act(action, input)
  }
  return (
    <>
      {allowedActions.includes('ACCEPT_ANSWER') && correction && (
        <AcceptAnswer
          key={correctionId}
          correction={correction}
          onAccept={(position) => {
            setAcceptedFor(correctionId)
            actVia('ACCEPT_ANSWER', { choice: position })
          }}
          problem={
            lastActed === 'ACCEPT_ANSWER' && acceptedFor === correctionId ? problem : undefined
          }
        />
      )}
      {allowedActions.includes('SUGGEST') && (
        <div className="studio-bar-suggestion">
          <AnswerField
            label="Vorschlag"
            placeholder="Vorschlag eingeben"
            maxLength={140}
            submitLabel="Vorschlagen"
            view={content}
            onSubmit={(text) => actVia('SUGGEST', { text })}
            problem={lastActed === 'SUGGEST' ? problem : undefined}
          />
        </div>
      )}
    </>
  )
}

function correctionIdOf({ player, input, hiddenPositions }: SurveyBoardCorrection) {
  return [player, input, ...hiddenPositions].join('\n')
}
