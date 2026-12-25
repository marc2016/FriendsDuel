import { InBar } from '@/components/InBar'
import { fieldSize } from '@/rounds/fieldSize'
import type { PixelSnakesView } from '@/generated/messages'
import { snakeColour } from '@/looks/pixelSnakesPalette'
import { DirectionPad } from '@/rounds/pixelSnakes/DirectionPad'
import { PixelSnakesResult } from '@/rounds/pixelSnakes/PixelSnakesResult'
import { SnakeField } from '@/rounds/pixelSnakes/SnakeField'
import { SnakeStick } from '@/rounds/pixelSnakes/SnakeStick'
import { restartLine, restartSeconds } from '@/rounds/pixelSnakes/pixelSnakesText'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function PixelSnakesPhoneView({ content, allowedActions, act }: PhoneViewProps) {
  const view = content as PixelSnakesView
  const own = view.snakes.find((snake) => snake.nickname === view.me)
  const waiting = own !== undefined && own.waiting > 0
  const running = view.phase === 'countdown' || view.phase === 'playing'
  const enabled = running && !waiting && allowedActions.includes('SUGGEST')
  const heading = view.planned.at(-1) ?? own?.direction ?? 'UP'

  return (
    <div className="flex flex-col gap-3">
      {own && (
        <p className="flex justify-between gap-2 font-display text-2xl">
          <span className="flex min-w-0 items-center gap-2">
            <span className="shrink-0">Du bist</span>
            <span
              aria-hidden="true"
              className="block size-5 shrink-0 in-data-[look=animated]:rounded-full"
              style={{ backgroundColor: snakeColour(own.colour) }}
            />
            <span
              className="truncate"
              style={{ color: snakeColour(own.colour) }}
              data-testid="own-colour"
            >
              {own.nickname}
            </span>
          </span>
          <span aria-live="polite" className="shrink-0">
            Länge {own.length}
          </span>
        </p>
      )}
      <div className="studio-field relative" style={fieldSize(view.width / view.height, 3.5)}>
        <SnakeField view={view} own={view.me} />
        {view.phase === 'countdown' && (
          <p
            aria-live="assertive"
            className="absolute inset-0 flex items-center justify-center font-display text-2xl text-gold"
          >
            <span className="panel px-4 py-2">Gleich geht's los</span>
          </p>
        )}
        {view.phase === 'playing' && waiting && (
          <p
            aria-live="polite"
            className="absolute inset-0 flex items-center justify-center font-display text-xl"
          >
            <span className="panel px-4 py-2">
              {restartLine(restartSeconds(view, own.waiting))}
            </span>
          </p>
        )}
      </div>
      {view.result ? (
        <PixelSnakesResult result={view.result} />
      ) : (
        <InBar>
          <div className="flex w-full justify-center">
            {own && (
              <div className="hidden max-md:block pointer-coarse:block">
                <SnakeStick
                  enabled={enabled && view.phase === 'playing'}
                  act={act}
                  view={view}
                  own={own}
                />
              </div>
            )}
            <DirectionPad enabled={enabled} act={act} heading={heading} />
          </div>
        </InBar>
      )}
    </div>
  )
}
