import type { WordRoundView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { ResolutionTable } from '@/rounds/wordRound/ResolutionTable'
import { WritingProgress } from '@/rounds/wordRound/WritingProgress'

export function WordRoundSpectatorView({ content }: SpectatorViewProps) {
  const view = content as WordRoundView
  if (view.phase !== 'writing') {
    return (
      <div className="flex h-full w-full flex-col gap-[1cqmin] overflow-hidden px-[2cqmin] py-[1.2cqmin]">
        <ResolutionTable view={view} />
      </div>
    )
  }
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="panel-lit grid size-[24cqmin] shrink-0 place-items-center font-display text-[18cqmin] leading-none wide-wall:text-[15cqmin] text-gold">
        {view.letter}
      </p>
      <p className="panel-quiet shrink-0 px-[1.6cqmin] py-[0.4cqmin] text-round-label font-semibold tracking-[0.2em] uppercase">
        Durchgang {view.turnNumber} von {view.turnCount}
      </p>
      <WritingProgress view={view} />
    </div>
  )
}
