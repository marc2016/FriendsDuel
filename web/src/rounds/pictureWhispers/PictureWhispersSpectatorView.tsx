import { WallCaption, WallQuestion } from '@/components/stage/WallTexts'
import type { PictureWhispersView } from '@/generated/messages'
import { chainNumber, headline } from '@/rounds/pictureWhispers/chainTexts'
import { ChainOnTheWall } from '@/rounds/pictureWhispers/ChainOnTheWall'
import { PlayersDone } from '@/rounds/pictureWhispers/PlayersDone'
import { progress } from '@/rounds/pictureWhispers/progress'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

export function PictureWhispersSpectatorView({ content }: SpectatorViewProps) {
  const view = content as PictureWhispersView
  if (view.chain) {
    return (
      <div className="flex h-full w-full flex-col gap-[2cqmin] p-[2cqmin]">
        <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-[2cqmin] text-round-line text-muted-foreground">
          <p>{chainNumber(view.chain)}</p>
          <h2 className="text-center text-round-answer leading-none text-gold">{headline(view)}</h2>
          {view.phase === 'VOTING' && (
            <p className="text-right whitespace-nowrap">
              {view.done.length} von {view.players.length} sind fertig
            </p>
          )}
        </header>
        <ChainOnTheWall chain={view.chain} />
      </div>
    )
  }
  return (
    <div className="flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      {progress(view) && <WallCaption>{progress(view)}</WallCaption>}
      <WallQuestion size="heading" className="text-[6cqmin]">
        {headline(view)}
      </WallQuestion>
      {view.phase !== 'OVER' && <PlayersDone view={view} />}
    </div>
  )
}
