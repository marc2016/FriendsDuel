import { AnswerField } from '@/components/AnswerField'
import type { SurveyBoardView } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { Scene } from '@/rounds/surveyBoard/Scene'
import { Suggestions } from '@/rounds/surveyBoard/Suggestions'

export function SurveyBoardPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as SurveyBoardView
  return (
    <div className="@container flex flex-col gap-3">
      <Scene view={view} />
      {view.suggestions.length > 0 && <Suggestions suggestions={view.suggestions} />}
      {allowedActions.includes('SUGGEST') && (
        <AnswerField
          label="Vorschlag"
          placeholder="Vorschlag eingeben"
          maxLength={140}
          submitLabel="Vorschlagen"
          view={content}
          onSubmit={(text) => act('SUGGEST', { text })}
          problem={problem}
        />
      )}
    </div>
  )
}
