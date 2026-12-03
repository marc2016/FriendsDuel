import type { SurveyBoardView } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { Scene } from '@/rounds/surveyBoard/Scene'

export function SurveyBoardPhoneView({ content }: PhoneViewProps) {
  return (
    <div className="@container flex flex-col gap-3">
      <Scene view={content as SurveyBoardView} />
    </div>
  )
}
