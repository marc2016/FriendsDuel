import type { ConfettiBombView } from '@/generated/messages'
import { BombBack } from '@/rounds/confettiBomb/BombBack'
import { BombReviewView } from '@/rounds/confettiBomb/BombReviewView'
import { ConfettiRain } from '@/rounds/confettiBomb/ConfettiRain'
import { News } from '@/rounds/confettiBomb/News'
import { faultsLine, moduleLine, solvedLine } from '@/rounds/confettiBomb/confettiBombText'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

export function ConfettiBombSpectatorView({ content, signalAt = null }: SpectatorViewProps) {
  const view = content as ConfettiBombView
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-[1.5cqmin] overflow-hidden p-[2cqmin] text-round-badge">
      <ConfettiRain />
      {view.phase === 'defusing' && (
        <>
          <p className="stage-caption text-muted-foreground">{moduleLine(view)}</p>
          <p className="text-center">
            {view.operator} sieht die Vorderseite. Alle anderen haben die Anleitung.
          </p>
          <BombBack view={view} clockEnd={signalAt} className="min-h-0 max-w-full flex-1" />
          <p className="flex w-full flex-wrap justify-around gap-x-[4cqmin]">
            <span className={view.faults > 0 ? 'text-bomb-red' : undefined}>
              {faultsLine(view)}
            </span>
            <span className="text-bomb-green">{solvedLine(view)}</span>
          </p>
          <div className="min-h-[1.5em]">
            <News />
          </div>
        </>
      )}
      {view.review && <BombReviewView view={view} review={view.review} />}
    </div>
  )
}
