import { useCallback, useEffect, useRef, useState } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { Costume, HideAndSeekEffectUnion, HideAndSeekView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { HalfResults } from './HalfResults'
import { COSTUMES, costumeText, foundText, revealText } from './hideAndSeekText'
import { useWatch } from './useWatch'
import { useDirection } from '@/rounds/moving/useDirection'
import type { Watch } from './world/Watch'
import type { WorldWindow } from './world/WorldGame'
import { openPart } from './world/worldMap'
import { WorldOverview } from './WorldOverview'
import { WorldWindows } from './WorldWindows'

const WHOLE = { x: 0, y: 0, width: 1, height: 1 }
const NEAR = 130
const NEAR_CHECK_MILLIS = 250

/**
 * The own view of a player: the world around the own figure and the controls. Online it carries the
 * whole game; on the sofa it also keeps the hiding places off the TV.
 */
export function HideAndSeekPhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as HideAndSeekView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback((command: string) => actNow.current('SUGGEST', { text: command }), [])
  const mayAct = allowedActions.includes('SUGGEST')
  const watch = useWatch(view, mayAct, send)
  const { direction, steer } = useDirection()
  const mine = view.figures.find(({ nickname }) => nickname === view.me)
  const played = view.phase === 'hiding' || view.phase === 'seeking'
  const walks = played && mine !== undefined && !mine.found
  const { width, height } = openPart(view.edge)

  if (!played) {
    return (
      <div className="flex flex-col gap-3">
        {view.phase === 'reveal' && <Reveal view={view} watch={watch} />}
        <HalfResults results={view.results} />
      </div>
    )
  }
  if (view.phase === 'hiding' && !view.ofTheHiders) {
    return (
      <div className="flex flex-col gap-2">
        <Line strong>Merk dir, was wo steht!</Line>
        <div className="studio-field" style={fieldSize(width / height, 5)}>
          <WorldOverview
            edge={view.edge}
            things={view.things}
            label="Karte der Welt mit allen Gegenständen"
          />
        </div>
        <Line>Die anderen verstecken sich. Gleich suchst du im Dunkeln.</Line>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <Headline view={view} watch={watch} found={mine?.found ?? false} />
      <div
        className="studio-field field-wide relative max-md:h-[clamp(11rem,100svh-31rem,25rem)] md:aspect-video"
        style={fieldSize(16 / 9, 5)}
      >
        <WorldWindows
          watch={watch}
          windows={[{ ...WHOLE, follow: view.me ?? view.figures[0]?.nickname ?? '' }]}
          direction={direction}
          label={view.ofTheHiders ? 'Die Welt um dich herum' : 'Die Welt im Licht der Taschenlampe'}
          className="absolute inset-0"
        />
        <WorldOverview
          edge={view.edge}
          watch={watch}
          me={view.me}
          label="Kleine Karte"
          className="absolute right-2 bottom-2 w-24 border-2 border-ink opacity-85 in-data-[look=animated]:rounded-xl md:w-40"
        />
      </div>
      {problem && <Problem>{problem}</Problem>}
      {walks && (
        <InBar>
          <div className="thumbs flex w-full items-center justify-center gap-4">
            <div className="hidden shrink-0 max-md:block pointer-coarse:block">
              <Stick onSteer={steer} />
            </div>
            {view.ofTheHiders ? (
              <Wardrobe watch={watch} worn={mine.costume} enabled={mayAct} />
            ) : (
              <CatchButton dark={mine.dark} enabled={mayAct} onCatch={() => send('catch')} />
            )}
          </div>
        </InBar>
      )}
    </div>
  )
}

function Line({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <p
      data-stage-text
      aria-live="polite"
      className={cn('text-center', strong && 'font-display text-2xl text-gold')}
    >
      {children}
    </p>
  )
}

function Headline({ view, watch, found }: { view: HideAndSeekView; watch: Watch; found: boolean }) {
  const near = useNearestSeeker(watch, view.ofTheHiders && view.phase === 'seeking' && !found)
  const latest = useLatestShowMoment(
    (moment) =>
      moment.type === 'roundEffect' &&
      (moment.effect.type === 'hiderCaught' || moment.effect.type === 'nobodyCaught'),
  )
  if (found) {
    return <Line strong>Du wurdest gefunden!</Line>
  }
  if (view.phase === 'hiding') {
    return <Line strong>Versteck dich!</Line>
  }
  if (view.ofTheHiders) {
    return <Line strong>{near ? `${near} ist ganz nah!` : `Pssst! ${foundText(view)}`}</Line>
  }
  const effect =
    latest?.moment.type === 'roundEffect'
      ? (latest.moment.effect as HideAndSeekEffectUnion)
      : undefined
  if (effect?.type === 'hiderCaught') {
    return (
      <Line strong>
        {effect.costume
          ? `${effect.player} war ${costumeText(effect.costume)}!`
          : `${effect.player} gefunden!`}
      </Line>
    )
  }
  return <Line strong>{foundText(view)}</Line>
}

function useNearestSeeker(watch: Watch, looking: boolean) {
  const [near, setNear] = useState<string>()
  useEffect(() => {
    if (!looking) {
      return
    }
    const checking = setInterval(() => setNear(watch.nearestSeeker(NEAR)), NEAR_CHECK_MILLIS)
    return () => clearInterval(checking)
  }, [watch, looking])
  return looking ? near : undefined
}

function Wardrobe({
  watch,
  worn,
  enabled,
}: {
  watch: Watch
  worn: Costume | null
  enabled: boolean
}) {
  const dress = useRef<(costume: Costume | null) => void>(() => {})
  useEffect(() => {
    dress.current = (costume) => {
      if (enabled) {
        watch.dress(costume)
      }
    }
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const chosen = COSTUMES[Number(event.key) - 1]
      if (chosen && !event.repeat) {
        dress.current(chosen.costume)
      } else if (event.key === ' ' && !event.repeat) {
        event.preventDefault()
        dress.current(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      role="group"
      aria-label="Verkleidung"
      className="grid min-w-0 grid-cols-2 gap-2 sideways:gap-1 md:flex"
    >
      {COSTUMES.map(({ costume, name }, index) => (
        <Button
          key={costume}
          type="button"
          variant={worn === costume ? 'default' : 'secondary'}
          aria-pressed={worn === costume}
          disabled={!enabled}
          onClick={() => dress.current(costume)}
        >
          <span aria-hidden="true" className="hidden md:pointer-fine:inline">
            {index + 1}
          </span>
          {name}
        </Button>
      ))}
      <Button
        type="button"
        variant="secondary"
        className="max-md:col-span-2"
        disabled={!enabled || worn === null}
        onClick={() => dress.current(null)}
      >
        Kostüm aus
      </Button>
    </div>
  )
}

function CatchButton({
  dark,
  enabled,
  onCatch,
}: {
  dark: boolean
  enabled: boolean
  onCatch: () => void
}) {
  const ready = enabled && !dark
  const press = useRef(() => {})
  useEffect(() => {
    press.current = () => {
      if (ready) {
        onCatch()
      }
    }
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ') {
        event.preventDefault()
        if (!event.repeat) {
          press.current()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <Button
      type="button"
      disabled={!ready}
      className="h-20 min-w-40 touch-none sideways:min-w-0 text-2xl select-none md:h-14"
      onPointerDown={(event) => {
        event.preventDefault()
        press.current()
      }}
    >
      {dark ? 'Licht aus …' : 'Erwischt!'}
    </Button>
  )
}

function Reveal({ view, watch }: { view: HideAndSeekView; watch: Watch }) {
  const windows: WorldWindow[] = [{ ...WHOLE, follow: placeShown(view) }]
  return (
    <>
      <Line strong>{revealText(view) || 'Licht an!'}</Line>
      <div
        className="studio-field field-wide relative aspect-square md:aspect-video"
        style={fieldSize(16 / 9, 10)}
      >
        <WorldWindows
          watch={watch}
          windows={windows}
          label="Die Kamera zeigt die Verstecke"
          className="absolute inset-0"
        />
      </div>
    </>
  )
}

export function placeShown(view: HideAndSeekView) {
  const { x, y } = view.figures.filter(({ seeks }) => !seeks)[view.shown] ?? { x: 710, y: 430 }
  return { x, y }
}
