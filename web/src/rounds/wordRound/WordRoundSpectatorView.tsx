import type { WordRoundView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

export function WordRoundSpectatorView({ content }: SpectatorViewProps) {
  const view = content as WordRoundView
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[2cqmin]">
      <p className="text-round-detail text-muted-foreground">
        Durchgang {view.turnNumber} von {view.turnCount}
      </p>
      <p className="font-display text-[20cqmin] leading-none text-gold">{view.letter}</p>
    </div>
  )
}
