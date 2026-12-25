import type { SurveyBoardView } from '@/generated/messages'
import { useOnTelevision } from '@/lib/television'
import { useWideScreen } from '@/lib/useWideScreen'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { Scene } from '@/rounds/surveyBoard/Scene'
import { Suggestions } from '@/rounds/surveyBoard/Suggestions'
import { SurveyBoardControls } from '@/rounds/surveyBoard/SurveyBoardControls'

export function SurveyBoardPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as SurveyBoardView
  const onTelevision = useOnTelevision()
  const wide = useWideScreen()
  return (
    <div className="@container mx-auto flex w-full max-w-5xl flex-col gap-2 md:gap-1">
      {!onTelevision && <Scene view={view} />}
      {view.suggestions.length > 0 && <Suggestions suggestions={view.suggestions} />}
      {!wide && (
        <SurveyBoardControls
          content={content}
          allowedActions={allowedActions}
          act={act}
          problem={problem}
        />
      )}
    </div>
  )
}
