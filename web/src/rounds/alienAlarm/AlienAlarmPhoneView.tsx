import { useCallback, useEffect, useRef, useState } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { AlienAlarmView, AlienKind } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { ALIEN_ART, CRYSTAL, POWER_ART, type Art } from '@/looks/alienAlarm/alienArt'
import { attackerColour } from '@/looks/alienAlarm/palette'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { AlarmField } from './AlarmField'
import { StillPicture } from '@/rounds/moving/StillPicture'
import { MOST_CRYSTALS, POWERS, SENDABLE, TEAM_NAMES } from './alienAlarmText'
import type { AlarmWatch } from './game/AlarmWatch'
import type { Point } from './game/field'
import { StationResults } from './StationResults'
import { useWatched } from '@/rounds/moving/useWatched'
import { useAlarmWatch } from './useAlarmWatch'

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
  const [hasSent, setHasSent] = useState(false)
  const [missing, tellMissing] = useMissing()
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
    if (!pressed) {
      return
    }
    const { price } = SENDABLE.find((alien) => alien.kind === kind)!
    if (watch.myEnergy() < price) {
      tellMissing(price - watch.myEnergy())
    } else {
      watch.sendAlien(kind, point)
      setHasSent(true)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Headline
        view={view}
        colour={side?.colour}
        defends={defends}
        hasSent={hasSent}
        watch={watch}
      />
      <div className="studio-field field-spread aspect-4/3" style={fieldSize(4 / 3, 5)}>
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
            <AttackControls
              watch={watch}
              colour={side.colour}
              chosen={kind}
              onChoose={setKind}
              missing={missing}
              onMissing={tellMissing}
            />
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
  hasSent,
  watch,
}: {
  view: AlienAlarmView
  colour?: number
  defends: boolean
  hasSent: boolean
  watch: AlarmWatch
}) {
  const left = useWatched(useCallback(() => watch.left(), [watch]))
  let text = `Noch ${left} % Energie`
  if (view.phase === 'result' || view.phase === 'over') {
    text = left > 0 ? `Die Station steht noch: ${left} %` : 'Die Station ist gefallen!'
  } else if (colour !== undefined && !(hasSent && view.phase === 'playing')) {
    text = 'Tippe auf deinen Rand'
  } else if (view.phase === 'ready') {
    text = defends
      ? 'Ihr verteidigt die Station!'
      : `${TEAM_NAMES[view.defenders]} verteidigt die Station`
  }
  return (
    <p
      data-stage-text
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
      className="h-4 w-full overflow-hidden border-2 border-ink bg-ink in-data-[look=animated]:rounded-full"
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
  const jammed = useWatched(useCallback(() => (watch.mine()?.jammed ? 1 : 0), [watch])) === 1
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
    <div className="thumbs flex w-full items-center justify-center gap-4">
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
          {jammed ? 'Gestört!' : hot ? 'Zu heiß!' : 'Laser'}
        </Button>
        <p className="hidden text-center md:pointer-fine:block">
          {jammed
            ? 'Dein Laser ist gestört!'
            : hot
              ? 'Zu heiß! Kurz loslassen.'
              : 'Maus: zielen · gedrückt halten: Laser'}
        </p>
        <Bar label="Hitze des Lasers" part={heat / 100} alarm={hot || heat > 70} />
      </div>
    </div>
  )
}

const MISSING_MILLIS = 1500

/** How many crystals the last try lacked, for a moment. */
function useMissing() {
  const [missing, setMissing] = useState<number | null>(null)
  const clearing = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(clearing.current), [])
  const tell = useCallback((crystals: number) => {
    clearTimeout(clearing.current)
    setMissing(crystals)
    clearing.current = setTimeout(() => setMissing(null), MISSING_MILLIS)
  }, [])
  return [missing, tell] as const
}

function AttackControls({
  watch,
  colour,
  chosen,
  onChoose,
  missing,
  onMissing,
}: {
  watch: AlarmWatch
  colour: number
  chosen: AlienKind
  onChoose: (kind: AlienKind) => void
  missing: number | null
  onMissing: (crystals: number) => void
}) {
  const crystals = useWatched(useCallback(() => watch.myEnergy(), [watch]))
  const plain = attackerColour(colour)
  const alien = SENDABLE.find(({ kind }) => kind === chosen)!

  const spendOn = useCallback(
    ({ power, price }: (typeof POWERS)[number]) => {
      const lacks = price - watch.myEnergy()
      if (lacks > 0) {
        onMissing(lacks)
      } else {
        watch.usePower(power)
      }
    },
    [watch, onMissing],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return
      }
      const number = Number(event.key) - 1
      if (SENDABLE[number]) {
        onChoose(SENDABLE[number].kind)
      } else if (POWERS[number - SENDABLE.length]) {
        spendOn(POWERS[number - SENDABLE.length])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onChoose, spendOn])

  return (
    <div className="thumbs flex w-full flex-col gap-2 md:flex-row md:items-center md:gap-4">
      <div className="flex items-center gap-3 sideways:flex-col sideways:items-start sideways:gap-1 md:w-40 md:shrink-0 md:flex-col md:items-start md:gap-0">
        <p
          role="meter"
          aria-label="Kristalle"
          aria-valuemin={0}
          aria-valuemax={MOST_CRYSTALS}
          aria-valuenow={crystals}
          className={cn(
            'flex shrink-0 items-center gap-2 font-display text-5xl leading-none text-gold tabular-nums',
            missing !== null && 'text-team-red motion-safe:animate-pop',
          )}
        >
          <StillPicture art={CRYSTAL} colour={plain} className="h-9 w-8" />
          {crystals}
        </p>
        <p aria-live="polite" className="min-w-0 text-base leading-tight">
          {missing !== null ? `Es fehlen ${missing} Kristalle.` : `${alien.name}: ${alien.hint}`}
        </p>
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-4 gap-2 sideways:grid-cols-2 sideways:gap-1.5 md:grid-cols-8">
        {SENDABLE.map(({ kind, name, price, hint }) => (
          <Purchase
            key={kind}
            art={ALIEN_ART[kind]}
            name={name}
            hint={hint}
            price={price}
            crystals={crystals}
            colour={plain}
            chosen={chosen === kind}
            onClick={() => onChoose(kind)}
          />
        ))}
        {POWERS.map((each) => (
          <Purchase
            key={each.power}
            art={POWER_ART[each.power]}
            name={each.name}
            hint={each.hint}
            price={each.price}
            crystals={crystals}
            colour={plain}
            onClick={() => spendOn(each)}
          />
        ))}
      </div>
    </div>
  )
}

/** A button with its price, which fills up until the crystals suffice. */
function Purchase({
  art,
  name,
  hint,
  price,
  crystals,
  colour,
  chosen,
  onClick,
}: {
  art: Art
  name: string
  hint: string
  price: number
  crystals: number
  colour: string
  /** Left out for what works at once instead of being chosen. */
  chosen?: boolean
  onClick: () => void
}) {
  const enough = crystals >= price
  return (
    <Button
      type="button"
      variant={chosen ? 'default' : 'secondary'}
      aria-pressed={chosen}
      title={hint}
      className="relative h-20 min-w-0 flex-col gap-0 overflow-hidden px-1 pt-1 pb-2.5 leading-none sideways:h-11 sideways:flex-row sideways:gap-1 sideways:pt-0"
      onClick={onClick}
    >
      <StillPicture
        art={art}
        colour={colour}
        className={cn('h-7 w-10 sideways:h-6 sideways:w-8', !enough && 'opacity-45')}
      />
      <span className="text-sm sideways:sr-only">{name}</span>
      <span className={cn('flex items-center gap-1 text-base', !enough && 'opacity-70')}>
        <StillPicture art={CRYSTAL} colour={colour} className="h-3.5 w-3" />
        {price}
      </span>
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-1.5 bg-gold"
        style={{ width: `${enough ? 100 : (crystals / price) * 100}%`, backgroundColor: colour }}
      />
    </Button>
  )
}
