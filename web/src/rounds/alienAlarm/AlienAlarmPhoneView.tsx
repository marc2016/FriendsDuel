import { useCallback, useEffect, useRef, useState } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { AlienAlarmView, AlienKind } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { attackerColour } from '@/looks/alienAlarm/palette'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { AlarmField } from './AlarmField'
import { AlienPicture } from './AlienPicture'
import { MOST_ENERGY, SENDABLE, TEAM_NAMES } from './alienAlarmText'
import type { AlarmWatch } from './game/AlarmWatch'
import type { Point } from './game/field'
import { StationResults } from './StationResults'
import { useAlarmWatch, useWatched } from './useAlarmWatch'

/**
 * The own view of a player: the whole field and the controls. Online it carries the whole game; on
 * the sofa the TV shows the field large.
 */
export function AlienAlarmPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as AlienAlarmView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback((command: string) => actNow.current('SUGGEST', { text: command }), [])
  const mayAct = allowedActions.includes('SUGGEST')
  const watch = useAlarmWatch(view, mayAct, send)
  const [kind, setKind] = useState<AlienKind>('KRABBLER')
  const side = view.sides.find(({ nickname }) => nickname === view.me)
  const defends = view.picture.defenders.some(({ nickname }) => nickname === view.me)
  const playing = view.phase === 'playing'

  const defend = (point: Point, pressed: boolean) => {
    watch.aimAt(point)
    if (pressed) {
      watch.hold()
    }
  }
  const attack = (point: Point, pressed: boolean) => {
    if (pressed) {
      watch.sendAlien(kind, point)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Headline view={view} colour={side?.colour} defends={defends} watch={watch} />
      <div className="studio-field aspect-4/3" style={fieldSize(4 / 3, 5)}>
        <AlarmField
          watch={watch}
          label="Die Raumstation auf dem Mond"
          className="h-full w-full"
          onPoint={playing ? (defends ? defend : side ? attack : undefined) : undefined}
          onLetGo={() => watch.release()}
        />
      </div>
      {problem && <Problem>{problem}</Problem>}
      {view.results.length > 0 && !playing && <StationResults results={view.results} />}
      {(view.phase === 'ready' || playing) && (defends || side) && (
        <InBar>
          {side ? (
            <Aliens watch={watch} colour={side.colour} chosen={kind} onChoose={setKind} />
          ) : (
            <LaserControls watch={watch} enabled={mayAct && playing} />
          )}
        </InBar>
      )}
    </div>
  )
}

function Headline({
  view,
  colour,
  defends,
  watch,
}: {
  view: AlienAlarmView
  colour?: number
  defends: boolean
  watch: AlarmWatch
}) {
  const left = useWatched(useCallback(() => watch.left(), [watch]))
  let text = `Noch ${left} % Energie`
  if (view.phase === 'result' || view.phase === 'over') {
    text = left > 0 ? `Die Station steht noch: ${left} %` : 'Die Station ist gefallen!'
  } else if (colour !== undefined) {
    text = 'Tippe auf deinen Rand'
  } else if (view.phase === 'ready') {
    text = defends
      ? 'Ihr verteidigt die Station!'
      : `${TEAM_NAMES[view.defenders]} verteidigt die Station`
  }
  return (
    <p
      aria-live={view.phase === 'playing' ? 'off' : 'polite'}
      className="text-center font-display text-2xl text-gold"
      style={
        colour !== undefined && view.phase !== 'result' ? { color: attackerColour(colour) } : {}
      }
    >
      {text}
    </p>
  )
}

function Bar({
  label,
  part,
  colour,
  alarm,
}: {
  label: string
  part: number
  colour?: string
  alarm?: boolean
}) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(part * 100)}
      className="h-4 w-full border-2 border-ink bg-ink"
    >
      <div
        className={cn('h-full bg-gold', alarm && 'bg-team-red')}
        style={{ width: `${part * 100}%`, ...(colour && { backgroundColor: colour }) }}
      />
    </div>
  )
}

function LaserControls({ watch, enabled }: { watch: AlarmWatch; enabled: boolean }) {
  const heat = useWatched(useCallback(() => watch.mine()?.heat ?? 0, [watch]))
  const hot = useWatched(useCallback(() => (watch.mine()?.hot ? 1 : 0), [watch])) === 1
  const steered = useRef<Point>({ x: 0, y: 0 })

  useEffect(() => {
    // While the stick is held, the aim follows an alien that walks on.
    const following = setInterval(() => watch.steer(steered.current), 50)
    const letGo = () => watch.release()
    window.addEventListener('blur', letGo)
    return () => {
      clearInterval(following)
      window.removeEventListener('blur', letGo)
    }
  }, [watch])

  return (
    <div className="flex w-full items-center justify-center gap-4">
      <div className="hidden shrink-0 max-md:block pointer-coarse:block">
        <Stick
          onSteer={(direction) => {
            steered.current = direction
            watch.steer(direction)
          }}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 md:max-w-sm">
        <Button
          type="button"
          disabled={!enabled}
          className="h-20 w-full touch-none text-2xl select-none md:hidden md:pointer-coarse:flex"
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.setPointerCapture?.(event.pointerId)
            watch.hold()
          }}
          onPointerUp={() => watch.release()}
          onPointerCancel={() => watch.release()}
          onContextMenu={(event) => event.preventDefault()}
        >
          {hot ? 'Zu heiß!' : 'Laser'}
        </Button>
        <p className="hidden text-center md:pointer-fine:block">
          {hot ? 'Zu heiß! Kurz loslassen.' : 'Maus: zielen · gedrückt halten: Laser'}
        </p>
        <Bar label="Hitze des Lasers" part={heat / 100} alarm={hot || heat > 70} />
      </div>
    </div>
  )
}

function Aliens({
  watch,
  colour,
  chosen,
  onChoose,
}: {
  watch: AlarmWatch
  colour: number
  chosen: AlienKind
  onChoose: (kind: AlienKind) => void
}) {
  const energy = useWatched(useCallback(() => watch.myEnergy(), [watch]))
  const plain = attackerColour(colour)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const alien = SENDABLE[Number(event.key) - 1]
      if (alien && !event.ctrlKey && !event.metaKey && !event.altKey) {
        onChoose(alien.kind)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onChoose])

  return (
    <div className="flex w-full flex-col gap-2 md:flex-row md:items-center">
      <div
        role="group"
        aria-label="Aliens"
        className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:grid-cols-4"
      >
        {SENDABLE.map(({ kind, name, price, hint }) => (
          <Button
            key={kind}
            type="button"
            variant={chosen === kind ? 'default' : 'secondary'}
            aria-pressed={chosen === kind}
            className={cn('h-16 justify-start gap-2 px-2 md:h-14', energy < price && 'opacity-55')}
            onClick={() => onChoose(kind)}
          >
            <AlienPicture kind={kind} colour={plain} className="h-9 w-11 shrink-0" />
            <span className="flex min-w-0 flex-col items-start leading-tight">
              <span>
                {name} {price}
              </span>
              <span className="text-sm opacity-80">{hint}</span>
            </span>
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-2 md:w-44 md:flex-col md:items-stretch md:gap-0">
        <span className="shrink-0 whitespace-nowrap">Energie {energy}</span>
        <Bar label="Energie" part={energy / MOST_ENERGY} colour={plain} />
      </div>
    </div>
  )
}
