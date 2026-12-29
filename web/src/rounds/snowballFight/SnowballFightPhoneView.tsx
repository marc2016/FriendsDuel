import { useCallback, useEffect, useRef } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { SnowballFightView, SnowballKind } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { SNOWBALL_FIGHT_PALETTE } from '@/looks/snowballFight/palette'
import { ballArt } from '@/looks/snowballFight/snowArt'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import { StillPicture } from '@/rounds/moving/StillPicture'
import { useDirection } from '@/rounds/moving/useDirection'
import { useWatched } from '@/rounds/moving/useWatched'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { FightResults } from './FightResults'
import { ballName, type FightWatch } from './game/FightWatch'
import { MOST_BALLS, radiusOf, sizeOf } from './game/field'
import { SnowField } from './SnowField'
import { pointsText, resultText } from './snowballFightText'
import { useFightWatch } from './useFightWatch'

/**
 * The own view of a player: the whole field, on which pulling and letting go throws, and below it
 * the stick, the button that forms balls, the balls in stock and the two ways to throw.
 */
export function SnowballFightPhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt,
}: PhoneViewProps) {
  const view = content as SnowballFightView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback(
    (text: string, durationMillis: number) => actNow.current('SUGGEST', { text, durationMillis }),
    [],
  )
  const mayAct = allowedActions.includes('SUGGEST')
  const watch = useFightWatch(view, signalAt, mayAct, send)
  const fights = view.me !== null && (view.phase === 'ready' || view.phase === 'playing')
  const over = view.phase === 'result' || view.phase === 'over'

  return (
    <div className="flex flex-col gap-2">
      <Headline view={view} watch={watch} />
      <div className="studio-field aspect-video" style={fieldSize(16 / 9, 3.5)}>
        <SnowField watch={watch} className="h-full w-full" plays={fights} />
      </div>
      {problem && <Problem>{problem}</Problem>}
      {over && <FightResults view={view} />}
      {fights && (
        <InBar>
          <Controls watch={watch} enabled={mayAct && view.phase === 'playing'} />
        </InBar>
      )}
    </div>
  )
}

function Headline({ view, watch }: { view: SnowballFightView; watch: FightWatch }) {
  const points = useWatched(useCallback(() => watch.mine()?.points ?? 0, [watch]))
  const news = useWatched(useCallback(() => watch.lastNews(), [watch]))
  const mine = view.throwers.find(({ nickname }) => nickname === view.me)
  let text = news || pointsText(points)
  if (view.phase === 'ready') {
    text = mine
      ? `Du stehst ${mine.walk.leftSide ? 'links' : 'rechts'}!`
      : 'Gleich fliegt der Schnee!'
  } else if (view.phase !== 'playing') {
    text = resultText(view.roundPoints ?? {})
  } else if (!mine) {
    text = 'Der Schnee fliegt!'
  }
  return (
    <p
      data-stage-text
      aria-live={view.phase === 'playing' ? 'off' : 'polite'}
      className="text-center font-display text-2xl text-gold"
    >
      {text}
    </p>
  )
}

const FORM_KEYS = ['Space', 'Enter']

function Controls({ watch, enabled }: { watch: FightWatch; enabled: boolean }) {
  const hint = useWatched(useCallback(() => watch.hint(), [watch]))
  const ducked = useWatched(useCallback(() => watch.isDucked(), [watch]))
  const way = useWatched(useCallback(() => watch.throwing(), [watch]))
  const chosen = useWatched(useCallback(() => watch.chosen() ?? '', [watch]))
  const stock = useWatched(useCallback(() => (watch.mine()?.balls ?? []).join(' '), [watch]))
  const balls = stock ? (stock.split(' ') as SnowballKind[]) : []
  const { direction, steer } = useDirection()

  useEffect(() => {
    const steering = setInterval(() => watch.steer(direction()), 50)
    return () => {
      clearInterval(steering)
      watch.steer({ x: 0, y: 0 })
    }
  }, [watch, direction])

  useEffect(() => {
    const isElsewhere = ({ target }: KeyboardEvent) =>
      target instanceof HTMLElement && target.closest('button, input, textarea, a') !== null
    const down = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isElsewhere(event)) {
        return
      }
      const place = Number(event.key) - 1
      const ball = watch.mine()?.balls[place]
      if (event.code === 'Space') {
        event.preventDefault()
        watch.form(true)
      } else if (event.code === 'KeyQ' && !event.repeat) {
        watch.throwLike(watch.throwing() === 'high' ? 'flat' : 'high')
      } else if (ball) {
        watch.choose(ball)
      }
    }
    const up = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        watch.form(false)
      }
    }
    const letGo = () => watch.form(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', letGo)
    return () => {
      letGo()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', letGo)
    }
  }, [watch])

  return (
    <div className="thumbs flex w-full items-center justify-center gap-3">
      <div className="hidden shrink-0 max-md:block pointer-coarse:block">
        <Stick onSteer={steer} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 md:max-w-xl">
        <p className="flex min-h-12 items-center justify-center text-center md:min-h-6">
          {hint || (
            <>
              <span className="md:pointer-fine:hidden">Im Feld ziehen und loslassen</span>
              <span className="hidden md:pointer-fine:inline">
                Maus: ziehen und loslassen · WASD: gehen · Leertaste: formen · Q: Wurfart
              </span>
            </>
          )}
        </p>
        <Button
          type="button"
          disabled={!enabled}
          className="h-12 w-full touch-none text-xl select-none sideways:px-1 sideways:text-lg"
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.setPointerCapture?.(event.pointerId)
            watch.form(true)
          }}
          onPointerUp={() => watch.form(false)}
          onPointerCancel={() => watch.form(false)}
          onKeyDown={({ code }) => FORM_KEYS.includes(code) && watch.form(true)}
          onKeyUp={({ code }) => FORM_KEYS.includes(code) && watch.form(false)}
          onBlur={() => watch.form(false)}
          onContextMenu={(event) => event.preventDefault()}
        >
          {ducked ? 'Loslassen!' : 'Formen (halten)'}
        </Button>
        <div className="flex items-center justify-between gap-1 sideways:flex-wrap sideways:justify-center">
          <div role="group" aria-label="Schneebälle" className="flex sm:gap-1">
            {balls.map((kind, index) => (
              <BallButton
                key={index}
                kind={kind}
                chosen={kind === chosen && balls.indexOf(kind) === index}
                onChoose={() => watch.choose(kind)}
              />
            ))}
            {Array.from({ length: Math.max(0, MOST_BALLS - balls.length) }, (_, index) => (
              <span
                key={index}
                className="size-8 scale-50 sm:size-9 rounded-full"
                style={{ backgroundColor: SNOWBALL_FIGHT_PALETTE.noBall }}
              />
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            className="h-9 min-w-0 px-2 sm:px-3"
            disabled={!enabled}
            aria-label={way === 'high' ? 'Wurfart: hoch' : 'Wurfart: flach'}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => watch.throwLike(way === 'high' ? 'flat' : 'high')}
          >
            {way === 'high' ? 'Hoch' : 'Flach'}
          </Button>
        </div>
      </div>
    </div>
  )
}

function BallButton({
  kind,
  chosen,
  onChoose,
}: {
  kind: SnowballKind
  chosen: boolean
  onChoose: () => void
}) {
  const radius = radiusOf(sizeOf(kind))
  return (
    <button
      type="button"
      aria-label={ballName(kind)}
      aria-pressed={chosen}
      title={ballName(kind)}
      className={cn(
        'flex size-8 items-center justify-center rounded-md border-2 sm:size-9',
        chosen ? 'border-gold' : 'border-transparent',
      )}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onChoose}
    >
      <Ball radius={radius} giant={kind === 'GIANT'} />
    </button>
  )
}

const ARTS = new Map(
  [false, true].flatMap((giant) =>
    [3, 4, 5, 6, 7].map((radius) => [`${radius} ${giant}`, ballArt(radius, giant)] as const),
  ),
)

function Ball({ radius, giant }: { radius: number; giant: boolean }) {
  const size = (radius + 1) * 2
  return (
    <span className="block" style={{ width: size * 2, height: size * 2 }}>
      <StillPicture art={ARTS.get(`${radius} ${giant}`)!} colour="" className="size-full" />
    </span>
  )
}
