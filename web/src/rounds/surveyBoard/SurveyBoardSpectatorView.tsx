import type { SurveyBoardView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { Scene } from '@/rounds/surveyBoard/Scene'

export function SurveyBoardSpectatorView({ content }: SpectatorViewProps) {
  return (
    <div className="flex h-full w-full flex-col gap-[2cqh] p-[2cqh] text-[3.2cqh] [container-type:size]">
      <Scene view={content as SurveyBoardView} />
    </div>
  )
}
