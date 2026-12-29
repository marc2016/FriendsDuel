import { useCallback, useEffect } from 'react'
import { onMovement } from '@/connection/movements'
import type { SockHuntEffectUnion, SockHuntView } from '@/generated/messages'
import { useWatched } from '@/rounds/moving/useWatched'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { usePlaySound } from '@/sound/playSound'
import { HuntResults } from './HuntResults'
import { SockField } from './SockField'
import { resultText } from './sockHuntText'
import { useHuntWatch } from './useHuntWatch'

/** The TV shows the whole yard with every crosshair. */
export function SockHuntSpectatorView({ content, signalAt }: SpectatorViewProps) {
  const view = content as SockHuntView
  const watch = useHuntWatch(view, signalAt)
  const red = useWatched(useCallback(() => watch.sumOf('RED'), [watch]))
  const blue = useWatched(useCallback(() => watch.sumOf('BLUE'), [watch]))
  const over = view.phase === 'result' || view.phase === 'over'
  const playSound = usePlaySound()

  useEffect(
    () =>
      onMovement((movement) => {
        const said = movement as SockHuntEffectUnion
        // Pairs, golden socks and the cat have a sound of their own.
        if (said.type === 'pegThrown' && said.sock !== null && !said.pair && said.points < 5) {
          playSound('plop')
        }
      }),
    [playSound],
  )

  return (
    <div className="flex h-full w-full flex-col gap-[1cqmin] p-[1.5cqmin]">
      <h2
        aria-live={view.phase === 'playing' ? 'off' : 'polite'}
        className="text-center font-display text-round-answer text-gold"
      >
        {view.phase === 'ready' && <span data-stage-text>Sucht euer Fadenkreuz!</span>}
        {view.phase === 'playing' && (
          <>
            <span data-stage-text className="text-team-red">
              Rot {red}
            </span>{' '}
            ·{' '}
            <span data-stage-text className="text-team-blue">
              Blau {blue}
            </span>
          </>
        )}
        {over && <span data-stage-text>{resultText(view.roundPoints ?? {})}</span>}
      </h2>
      <div className="min-h-0 w-full flex-1 [container-type:size]">
        <SockField watch={watch} className="spread-on-tv mx-auto h-full" />
      </div>
      {over && <HuntResults view={view} large />}
    </div>
  )
}
