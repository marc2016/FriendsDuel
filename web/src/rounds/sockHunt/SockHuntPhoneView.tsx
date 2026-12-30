import { useCallback, useEffect, useRef } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { SockHuntView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { attackerColour } from '@/looks/alienAlarm/palette'
import { PEG } from '@/looks/sockHunt/sockArt'
import { SOCK_HUNT_PALETTE } from '@/looks/sockHunt/palette'
import { fieldSize } from '@/rounds/fieldSize'
import { Stick } from '@/rounds/moving/Stick'
import { StillPicture } from '@/rounds/moving/StillPicture'
import { useWatched } from '@/rounds/moving/useWatched'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { PEGS, type HuntWatch } from './game/HuntWatch'
import { HuntResults } from './HuntResults'
import { SockField } from './SockField'
import { pointsText, resultText } from './sockHuntText'
import { useHuntWatch } from './useHuntWatch'

/**
 * The own view of a player: on a large screen the whole yard and the mouse, on a phone the part
 * around the own crosshair with a stick. A tap on a sock throws too, so that it is played the same
 * way with and without a TV.
 */
export function SockHuntPhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt,
}: PhoneViewProps) {
  const view = content as SockHuntView
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  })
  const send = useCallback(
    (text: string, durationMillis?: number) =>
      actNow.current('SUGGEST', { text, ...(durationMillis !== undefined && { durationMillis }) }),
    [],
  )
  const wide = useWideScreen()
  const mayAct = allowedActions.includes('SUGGEST')
  const watch = useHuntWatch(view, signalAt, mayAct, send)
  const hunts = view.me !== null && (view.phase === 'ready' || view.phase === 'playing')
  const over = view.phase === 'result' || view.phase === 'over'

  return (
    <div className="flex flex-col gap-2">
      <Headline view={view} watch={watch} />
      <div className="studio-field field-spread aspect-4/3" style={fieldSize(4 / 3, 5)}>
        <SockField watch={watch} className="h-full w-full" closeUp={!wide && hunts} plays={hunts} />
      </div>
      {problem && <Problem>{problem}</Problem>}
      {over && <HuntResults view={view} />}
      {hunts && (
        <InBar>
          <Controls watch={watch} enabled={mayAct && view.phase === 'playing'} />
        </InBar>
      )}
    </div>
  )
}

function Headline({ view, watch }: { view: SockHuntView; watch: HuntWatch }) {
  const points = useWatched(useCallback(() => watch.mine()?.points ?? 0, [watch]))
  const news = useWatched(useCallback(() => watch.lastNews(), [watch]))
  const colour = view.hunters.find(({ nickname }) => nickname === view.me)?.colour
  let text = news || pointsText(points)
  if (view.phase === 'ready') {
    text = view.me === null ? 'Gleich fliegen die Socken' : 'Das ist dein Fadenkreuz!'
  } else if (view.phase !== 'playing') {
    text = resultText(view.roundPoints ?? {})
  } else if (view.me === null) {
    text = 'Die Socken fliegen!'
  }
  return (
    <p
      data-stage-text
      aria-live={view.phase === 'playing' ? 'off' : 'polite'}
      className="text-center font-display text-2xl text-gold"
      style={
        view.phase === 'ready' && colour !== undefined ? { color: attackerColour(colour) } : {}
      }
    >
      {text}
    </p>
  )
}

function Controls({ watch, enabled }: { watch: HuntWatch; enabled: boolean }) {
  const pegs = useWatched(useCallback(() => watch.pegsLeft(), [watch]))
  const reloading = useWatched(useCallback(() => watch.isReloading(), [watch]))

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        watch.reload()
      }
    }
    const letGo = () => watch.steer({ x: 0, y: 0 })
    window.addEventListener('keydown', onKey)
    window.addEventListener('blur', letGo)
    return () => {
      letGo()
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('blur', letGo)
    }
  }, [watch])

  return (
    <div className="thumbs flex w-full items-center justify-center gap-4">
      <div className="hidden shrink-0 max-md:block pointer-coarse:block">
        <Stick onSteer={(tilt) => watch.steer(tilt)} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 md:max-w-sm">
        <Button
          type="button"
          disabled={!enabled}
          className="h-16 w-full touch-none text-2xl select-none md:hidden md:pointer-coarse:flex"
          onPointerDown={(event) => {
            event.preventDefault()
            watch.throwPeg()
          }}
          onContextMenu={(event) => event.preventDefault()}
        >
          {reloading ? 'Lädt nach …' : 'Werfen!'}
        </Button>
        <p className="hidden text-center md:pointer-fine:block">
          {reloading ? 'Neue Klammern kommen …' : 'Maus: zielen · Klick: werfen'}
        </p>
        <div className="flex flex-col items-center gap-2 md:flex-row md:justify-between">
          <div role="img" aria-label={`Klammern: ${pegs}`} className="flex gap-1">
            {Array.from({ length: PEGS }, (_, peg) =>
              peg < pegs ? (
                <StillPicture key={peg} art={PEG} colour="" className="h-7 w-5 md:h-9" />
              ) : (
                <span
                  key={peg}
                  className="h-7 w-5 scale-75 md:h-9"
                  style={{ backgroundColor: SOCK_HUNT_PALETTE.noPeg }}
                />
              ),
            )}
          </div>
          <Button
            type="button"
            variant="secondary"
            className="h-9 w-full md:w-auto"
            disabled={!enabled || reloading || pegs === PEGS}
            title="Taste R oder rechte Maustaste"
            onClick={() => watch.reload()}
          >
            Nachladen
          </Button>
        </div>
      </div>
    </div>
  )
}
