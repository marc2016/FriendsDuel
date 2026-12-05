import type { SurveyBoardView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { StudioScene } from '@/rounds/surveyBoard/StudioScene'

export function SurveyBoardSpectatorView({ content }: SpectatorViewProps) {
  return (
    <div className="relative flex h-full w-full flex-col gap-[1.6cqmin] overflow-hidden p-[2cqmin] [container-type:size]">
      <StudioScene view={content as SurveyBoardView} />
    </div>
  )
}
