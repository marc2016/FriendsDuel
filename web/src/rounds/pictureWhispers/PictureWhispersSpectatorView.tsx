import { WallCaption, WallQuestion } from '@/components/stage/WallTexts'
import type { PictureWhispersPhase, PictureWhispersView } from '@/generated/messages'
import { PlayersDone } from '@/rounds/pictureWhispers/PlayersDone'
import { progress } from '@/rounds/pictureWhispers/progress'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

const HEADLINES: Record<PictureWhispersPhase, string> = {
  CHOOSING: 'Sucht euch einen Satz aus!',
  PASSING: 'Zeichnen und beschreiben!',
  OVER: 'Die Stille Post ist angekommen.',
}

export function PictureWhispersSpectatorView({ content }: SpectatorViewProps) {
  const view = content as PictureWhispersView
  return (
    <div className="flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      {progress(view) && <WallCaption>{progress(view)}</WallCaption>}
      <WallQuestion size="heading" className="text-[6cqmin]">
        {HEADLINES[view.phase]}
      </WallQuestion>
      {view.phase !== 'OVER' && <PlayersDone view={view} />}
    </div>
  )
}
