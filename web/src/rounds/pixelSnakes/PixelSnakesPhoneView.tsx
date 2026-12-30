import { useCallback, useEffect, useRef } from 'react'
import { InBar } from '@/components/InBar'
import type { PixelSnakesView } from '@/generated/messages'
import { snakeColour } from '@/looks/pixelSnakesPalette'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import { useDirection } from '@/rounds/moving/useDirection'
import { useWatched } from '@/rounds/moving/useWatched'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import type { SnakesWatch } from './arena/SnakesWatch'
import { PixelSnakesResult } from './PixelSnakesResult'
import { restartLine } from './pixelSnakesText'
import { SnakeArena } from './SnakeArena'
import { useSnakesWatch } from './useSnakesWatch'

/** The own view of a player: the part of the arena around the own snake, and the stick. */
export function PixelSnakesPhoneView({ content, allowedActions, act }: PhoneViewProps) {
  const view = content as PixelSnakesView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback((command: string) => actNow.current('SUGGEST', { text: command }), [])
  const watch = useSnakesWatch(view, allowedActions.includes('SUGGEST'), send)
  const { direction, steer } = useDirection()
  const own = view.snakes.find(({ nickname }) => nickname === view.me)

  if (view.result) {
    return <PixelSnakesResult result={view.result} />
  }
  return (
    <>
      <div className="snake-arena relative" style={fieldSize(1, 0)}>
        <SnakeArena
          watch={watch}
          close={own !== undefined}
          direction={own && direction}
          className="h-full w-full"
        />
        {own && <OwnSnake watch={watch} name={own.nickname} colour={snakeColour(own.colour)} />}
        {view.phase === 'countdown' && (
          <p
            aria-live="assertive"
            className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center font-display text-2xl text-gold"
          >
            <span data-stage-panel data-stage-text className="panel px-4 py-2">
              Gleich geht's los
            </span>
          </p>
        )}
      </div>
      {own && (
        <InBar>
          <div className="thumbs flex w-full justify-center">
            <div className="hidden max-md:block pointer-coarse:block">
              <Stick onSteer={steer} colour={snakeColour(own.colour)} />
            </div>
            <p className="hidden md:pointer-fine:block">Pfeiltasten oder W, A, S, D: lenken</p>
          </div>
        </InBar>
      )}
    </>
  )
}

type OwnSnakeProps = { watch: SnakesWatch; name: string; colour: string }

/** The own colour and length above the arena, and how long the own snake still waits. */
function OwnSnake({ watch, name, colour }: OwnSnakeProps) {
  const length = useWatched(useCallback(() => watch.mine()?.length ?? 0, [watch]))
  const seconds = useWatched(useCallback(() => watch.secondsToWait(), [watch]))
  return (
    <>
      <p className="pointer-events-none absolute inset-x-2 top-2 flex justify-between gap-2 font-display text-xl">
        <span data-stage-panel className="panel flex min-w-0 items-center gap-2 px-2">
          <span
            aria-hidden="true"
            data-stage-panel
            className="block size-4 shrink-0 in-data-[look=animated]:rounded-full"
            style={{ backgroundColor: colour }}
          />
          <span
            data-stage-text
            className="truncate"
            style={{ color: colour }}
            data-testid="own-colour"
          >
            {name}
          </span>
        </span>
        <span aria-live="polite" data-stage-panel data-stage-text className="panel shrink-0 px-2">
          Länge {length}
        </span>
      </p>
      {seconds > 0 && (
        <p
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-xl"
        >
          <span data-stage-panel data-stage-text className="panel px-4 py-2">
            {restartLine(seconds)}
          </span>
        </p>
      )}
    </>
  )
}
