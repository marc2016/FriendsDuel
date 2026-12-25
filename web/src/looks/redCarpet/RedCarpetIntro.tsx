import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { waitingForTheRoomAdmin } from '@/components/PauseNotice'
import type { PauseView, ShowAdvance, TeamView, Waved } from '@/generated/messages'
import { GreetingScene } from '@/looks/host/GreetingScene'
import { greetingAt, greetingHasBegun, isWaving } from '@/looks/host/greetingTimeline'
import { useLook } from '@/looks/lookContext'
import { arrivalsIn, introDurationMillis, introMomentAt } from './introTimeline'
import { RedCarpetScene } from './RedCarpetScene'
import { SOFT_INTRO_BACKGROUND, SoftRedCarpetScene } from './SoftRedCarpetScene'

const FRAME_MILLIS = 40

type RedCarpetIntroProps = {
  pause: PauseView | null | undefined
  teams: TeamView[]
  serverClockOffset: number
  // With the room admin moving the show on, the last guest waits on the stage for "Weiter".
  advance?: ShowAdvance
  onSkip?: () => void
  // The player whose device this is; a TV has none.
  viewerNickname?: string
  onWave?: () => void
  wave?: Waved
}

// Lies above every page of the room while the evening waits for its guests: the server holds the
// first round in an intro pause, and every screen plays the red carpet from the pause's start on
// and the greeting of the show host after it.
export function RedCarpetIntro({ pause, ...rest }: RedCarpetIntroProps) {
  if (!pause?.intro) {
    return null
  }
  return <IntroPlaying pause={pause} {...rest} />
}

function IntroPlaying({
  pause,
  serverClockOffset,
  ...rest
}: RedCarpetIntroProps & { pause: PauseView }) {
  const [serverNow, setServerNow] = useState(() => Date.now() + serverClockOffset)
  useEffect(() => {
    const ticking = setInterval(() => setServerNow(Date.now() + serverClockOffset), FRAME_MILLIS)
    return () => clearInterval(ticking)
  }, [serverClockOffset])

  return greetingHasBegun(pause, serverNow) ? (
    <GreetingPart pause={pause} serverNow={serverNow} {...rest} />
  ) : (
    <RedCarpetPart since={pause.since} serverNow={serverNow} {...rest} />
  )
}

type PartProps = Omit<RedCarpetIntroProps, 'pause' | 'serverClockOffset'> & { serverNow: number }

function GreetingPart({
  pause,
  serverNow,
  teams,
  advance,
  onSkip,
  viewerNickname,
  onWave,
  wave,
}: PartProps & { pause: PauseView }) {
  const current = greetingAt(pause, serverNow)
  const waitsForTheRoomAdmin = !current && advance === 'MANUAL'
  // Until the server ends the pause, the last guest stays on the stage, without controls.
  const greeting = current ?? pause.greetings.at(-1)
  if (!greeting) {
    return null
  }
  return (
    <section
      aria-label="Begrüßung der Gäste"
      data-waiting={waitsForTheRoomAdmin || undefined}
      className="fixed inset-0 z-50 bg-background"
    >
      <GreetingScene
        greeting={greeting}
        teams={teams}
        waving={isWaving(wave, greeting.nickname, serverNow)}
        viewerNickname={current && viewerNickname}
        onWave={onWave}
      />
      {waitsForTheRoomAdmin && (
        <p
          role="status"
          // In the place of the name band, which is no longer needed, and above the button on a phone.
          className="absolute inset-x-4 bottom-20 mx-auto md:bottom-6 w-fit rounded-lg border border-gold bg-card px-4 py-3 text-center font-semibold text-gold"
        >
          {waitingForTheRoomAdmin(teams)}
        </p>
      )}
      {onSkip && <SkipButton onSkip={onSkip} label={current ? 'Fortsetzen' : 'Weiter'} />}
    </section>
  )
}

function RedCarpetPart({ since, serverNow, teams, onSkip }: PartProps & { since: number }) {
  const soft = useLook() === 'animated'
  const Scene = soft ? SoftRedCarpetScene : RedCarpetScene
  const arrivals = useMemo(() => arrivalsIn(teams), [teams])
  // Until the greeting begins or the server ends the pause, the last frame stays.
  const elapsed = Math.min(serverNow - since, introDurationMillis(arrivals.length) - 1)
  const moment = introMomentAt(elapsed, arrivals.length)
  const arriving = moment.part === 'arrival' ? arrivals[moment.index] : undefined
  const caption =
    moment.part === 'opening'
      ? 'Der Abend beginnt. Die Gäste treffen ein.'
      : arriving
        ? `${arriving.nickname} aus Team ${arriving.teamName} kommt über den roten Teppich.`
        : 'Bühne frei!'

  return (
    <section
      aria-label="Einzug der Gäste"
      data-testid="red-carpet-intro"
      data-part={moment.part}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0418]"
      style={soft ? { backgroundColor: SOFT_INTRO_BACKGROUND } : undefined}
    >
      <Scene
        moment={moment}
        elapsed={elapsed}
        arrivals={arrivals}
        flashesLightTheScreen={!prefersReducedMotion()}
      />
      <p role="status" className="sr-only">
        {caption}
      </p>
      {onSkip && <SkipButton onSkip={onSkip} label="Intro überspringen" />}
    </section>
  )
}

function SkipButton({ onSkip, label }: { onSkip: () => void; label: string }) {
  return (
    <Button variant="secondary" className="absolute right-4 bottom-4" onClick={onSkip}>
      {label}
    </Button>
  )
}

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}
