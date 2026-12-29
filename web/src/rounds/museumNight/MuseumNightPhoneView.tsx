import { useCallback, useEffect, useRef, type ReactNode } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { MuseumNightView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import { useDirection } from '@/rounds/moving/useDirection'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import type { Shown } from './game/MuseumGame'
import type { MuseumWatch } from './game/MuseumWatch'
import { MUSEUM, roomOf } from './game/museum'
import { TEAM_NAMES, outText, shortOutText } from './museumNightText'
import { MuseumPlan } from './MuseumPlan'
import { MuseumResults } from './MuseumResults'
import { MuseumWindow } from './MuseumWindow'
import { useHeld } from './useHeld'
import { useMuseumWatch, useWatched } from './useMuseumWatch'
import { useNews } from './useNews'

type Ask = (command: string) => void

/**
 * The own view of a player: the surroundings of the own figure or the picture of the own camera,
 * and the controls. Online it carries the whole game; on the sofa it also keeps the way of the
 * sneakers off the TV.
 */
export function MuseumNightPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as MuseumNightView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback((command: string) => actNow.current('SUGGEST', { text: command }), [])
  const { half, role } = view
  const ask = useCallback(
    (command: string) => {
      const [name, ...rest] = command.split(' ')
      send([name, half, ...rest].join(' '))
    },
    [send, half],
  )
  const playing = view.phase === 'playing'
  const mayAct = playing && allowedActions.includes('SUGGEST')
  const watch = useMuseumWatch(view, mayAct, send)
  const { direction, steer } = useDirection()

  if (view.phase === 'result' || view.phase === 'over') {
    return (
      <div className="flex flex-col gap-3">
        <Line strong>{outText(view.out, view.places.length)}</Line>
        <MuseumResults results={view.results} />
      </div>
    )
  }
  // A camera on the left wall looks to the right, so the plan covers less of its picture on the left.
  const camera = view.cameras.find(({ by }) => by !== null && by === view.me)
  const planOnTheLeft = camera !== undefined && MUSEUM.cameras[camera.number].angle < 90
  const shown: Shown = role === null ? 'whole' : role === 'CAMERA' ? 'camera' : 'figure'
  return (
    <div className="flex flex-col gap-2">
      <Headline view={view} watch={watch} />
      <div
        className="studio-field field-wide field-with-lines relative max-md:h-[clamp(11rem,100svh-33rem,25rem)] md:aspect-video"
        style={fieldSize(16 / 9, 7)}
      >
        <MuseumWindow
          watch={watch}
          shown={shown}
          direction={direction}
          label={role === 'CAMERA' ? 'Das Bild deiner Kamera' : 'Das Museum um dich herum'}
          className="absolute inset-0"
        />
        <MuseumPlan
          watch={watch}
          me={view.me}
          className={cn(
            'absolute bottom-1 w-20 border-2 border-ink opacity-85 in-data-[look=animated]:rounded-xl md:w-44',
            planOnTheLeft ? 'left-1' : 'right-1',
          )}
        />
      </div>
      <Hint view={view} watch={watch} />
      {problem && <Problem>{problem}</Problem>}
      {role && (
        <InBar>
          {role === 'CAMERA' ? (
            <CameraDesk key={half} view={view} watch={watch} enabled={mayAct} ask={ask} />
          ) : (
            <div className="thumbs flex w-full items-center justify-center gap-4">
              <div className="hidden shrink-0 max-md:block pointer-coarse:block">
                <Stick onSteer={steer} />
              </div>
              {role === 'SNEAKER' ? (
                <SneakerButtons key={half} view={view} watch={watch} enabled={mayAct} ask={ask} />
              ) : (
                <p className="max-w-52">Leuchte eine Sekunde lang auf jemanden.</p>
              )}
            </div>
          )}
        </InBar>
      )}
    </div>
  )
}

function Line({ children, strong }: { children: ReactNode; strong?: boolean }) {
  return (
    <p
      data-stage-text
      aria-live="polite"
      className={cn('min-h-6 text-center', strong && 'min-h-8 font-display text-2xl text-gold')}
    >
      {children}
    </p>
  )
}

function Headline({ view, watch }: { view: MuseumNightView; watch: MuseumWatch }) {
  const news = useNews()
  const someone = useWatched(useCallback(() => watch.inTheOwnPicture(), [watch]))
  if (view.phase === 'ready') {
    const tasks = {
      SNEAKER: 'Schleich dich an die Bilder!',
      GUARD: 'Du bist Wächter!',
      CAMERA: 'Du sitzt an den Kameras!',
    }
    return <Line strong>{view.role ? tasks[view.role] : 'Gleich geht das Licht aus.'}</Line>
  }
  if (someone) {
    return <Line strong>Da ist {someone}!</Line>
  }
  return <Line strong>{news ?? shortOutText(view.out, view.places.length)}</Line>
}

/** The line below the picture: what the own situation is and what to do next. */
function Hint({ view, watch }: { view: MuseumNightView; watch: MuseumWatch }) {
  const hint = useWatched(
    useCallback(() => {
      if (view.role === 'CAMERA') {
        const camera = watch.ownCamera()
        if (view.dark) {
          return 'Kein Strom! Gleich geht es weiter.'
        }
        return camera ? `Kamera ${camera.number + 1}: ${roomOf(camera).name}` : ''
      }
      if (view.role === 'GUARD') {
        return view.operators.length > 0
          ? 'Achte auf den Alarm der Kameras.'
          : 'Im Licht der Kameras siehst du, wer schleicht.'
      }
      const mine = view.role === 'SNEAKER' ? watch.mine() : undefined
      if (!mine) {
        return `Team ${TEAM_NAMES[view.sneakers]} schleicht.`
      }
      if (mine.out) {
        return 'Erwischt! Gleich startest du neu am Ausgang.'
      }
      if (mine.lit > 0) {
        return 'Raus aus dem Licht!'
      }
      if (mine.onCamera) {
        return 'Die Kamera sieht dich!'
      }
      if (mine.carries > 0) {
        const pictures = mine.carries === 1 ? '1 Bild' : `${mine.carries} Bilder`
        return `In deinem Rucksack: ${pictures}. Ab zum grünen Ausgang!`
      }
      return 'Rot: hier sieht dich eine Kamera.'
    }, [view, watch]),
  )
  return <Line>{hint}</Line>
}

type DeskProps = { view: MuseumNightView; watch: MuseumWatch; enabled: boolean; ask: Ask }

function SneakerButtons({ view, watch, enabled, ask }: DeskProps) {
  const state = useWatched(
    useCallback(() => {
      const mine = watch.mine()
      if (!mine || mine.out) {
        return 'waits'
      }
      return mine.carries >= 2 ? 'full' : watch.isAtAPicture() ? 'near' : 'far'
    }, [watch]),
  )
  const ready = enabled && state === 'near'
  const hang = useHeld({
    key: ' ',
    enabled: ready,
    onHold: () => ask('hang on'),
    onLetGo: () => ask('hang off'),
    // A last step that reaches the server after the button stops the taking down. The finger is
    // still there, so it starts anew; the server ignores this while the picture is coming down.
    againAfterMillis: 500,
  })
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 md:flex-row">
      <Button
        type="button"
        disabled={!ready}
        className="h-16 min-w-40 touch-none text-2xl select-none sideways:w-full sideways:min-w-0 md:h-14"
        {...hang}
      >
        {state === 'full' ? 'Rucksack voll' : 'Abhängen'}
      </Button>
      <p className="text-sm">
        3 Sekunden halten
        <span className="hidden md:pointer-fine:inline"> (Leertaste)</span>
      </p>
      <Button
        type="button"
        variant="secondary"
        disabled={!enabled || view.powerCut || state === 'waits'}
        onClick={() => ask('power')}
      >
        {view.powerCut ? 'Strom war schon aus' : 'Strom aus'}
      </Button>
    </div>
  )
}

function CameraDesk({ view, watch, enabled, ask }: DeskProps) {
  const someone = useWatched(useCallback(() => watch.inTheOwnPicture() !== undefined, [watch]))
  const own = view.cameras.find(({ by }) => by === view.me)
  const powered = enabled && !view.dark
  const turn = (direction: number) => ({
    enabled: powered,
    onHold: () => ask(`turn ${direction}`),
    onLetGo: () => ask('turn 0'),
  })
  const left = useHeld({ key: 'ArrowLeft', ...turn(-1) })
  const right = useHeld({ key: 'ArrowRight', ...turn(1) })
  const alarm = useHeld({ key: ' ', enabled: powered, onHold: () => ask('alarm') })

  const choose = useRef<(number: number) => void>(() => {})
  useEffect(() => {
    choose.current = (number) => {
      const camera = view.cameras.find((each) => each.number === number)
      if (enabled && camera?.by === null) {
        ask(`camera ${number}`)
      }
    }
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (/^[1-9]$/.test(event.key) && !event.repeat) {
        choose.current(Number(event.key) - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const big = 'h-16 touch-none text-2xl select-none sideways:h-12 sideways:flex-1 md:h-14'
  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-3 sideways:gap-1.5 md:flex-row">
      <div className="flex w-full justify-center gap-2 sideways:flex-wrap md:w-auto">
        <Button
          type="button"
          variant="secondary"
          aria-label="Nach links drehen"
          disabled={!powered}
          className={big}
          {...left}
        >
          ‹
        </Button>
        <Button
          type="button"
          disabled={!powered}
          className={cn(
            big,
            'min-w-36 flex-1 sideways:order-first sideways:flex-[1_0_100%]',
            someone && 'motion-safe:animate-pulse',
          )}
          {...alarm}
        >
          Alarm!
        </Button>
        <Button
          type="button"
          variant="secondary"
          aria-label="Nach rechts drehen"
          disabled={!powered}
          className={big}
          {...right}
        >
          ›
        </Button>
      </div>
      <div
        role="group"
        aria-label="Kameras"
        className="flex flex-wrap justify-center gap-2 sideways:gap-1 sideways:[&>button]:px-2"
      >
        {view.cameras.map(({ number, by }) => (
          <Button
            key={number}
            type="button"
            variant={number === own?.number ? 'default' : 'secondary'}
            aria-pressed={number === own?.number}
            disabled={!enabled || (by !== null && by !== view.me)}
            title={by !== null && by !== view.me ? `Hier sitzt ${by}` : undefined}
            onClick={() => choose.current(number)}
          >
            Kam. {number + 1}
          </Button>
        ))}
      </div>
    </div>
  )
}
