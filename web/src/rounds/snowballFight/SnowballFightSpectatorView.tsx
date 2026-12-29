import { useCallback, useEffect } from 'react'
import { onMovement } from '@/connection/movements'
import type { SnowballFightEffectUnion, SnowballFightView } from '@/generated/messages'
import { useWatched } from '@/rounds/moving/useWatched'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { usePlaySound } from '@/sound/playSound'
import { FightResults } from './FightResults'
import { SnowField } from './SnowField'
import { resultText } from './snowballFightText'
import { useFightWatch } from './useFightWatch'

/** The TV shows the whole field. */
export function SnowballFightSpectatorView({ content, signalAt }: SpectatorViewProps) {
  const view = content as SnowballFightView
  const watch = useFightWatch(view, signalAt)
  const red = useWatched(useCallback(() => watch.sumOf('RED'), [watch]))
  const blue = useWatched(useCallback(() => watch.sumOf('BLUE'), [watch]))
  const over = view.phase === 'result' || view.phase === 'over'
  const playSound = usePlaySound()

  useEffect(
    () =>
      onMovement((movement) => {
        const said = movement as SnowballFightEffectUnion
        // Hits of large balls have a sound of their own.
        if (said.type === 'snowballEnded' && said.end === 'HIT' && said.points < 4) {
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
        {view.phase === 'ready' && <span data-stage-text>Gleich fliegt der Schnee!</span>}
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
      <div className="min-h-0 w-full flex-1">
        <SnowField watch={watch} className="mx-auto h-full" />
      </div>
      {over && <FightResults view={view} large />}
    </div>
  )
}
