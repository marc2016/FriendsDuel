import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { PauseView, TeamView } from '@/generated/messages'
import { arrivalsIn, introDurationMillis, introMomentAt } from './introTimeline'
import { RedCarpetScene } from './RedCarpetScene'

const FRAME_MILLIS = 40

type RedCarpetIntroProps = {
  pause: PauseView | null | undefined
  teams: TeamView[]
  serverClockOffset: number
  onSkip?: () => void
}

// Lies above every page of the room while the evening waits for its guests: the server holds the
// first round in an intro pause, and every screen plays the intro from the pause's start on.
export function RedCarpetIntro({ pause, teams, serverClockOffset, onSkip }: RedCarpetIntroProps) {
  if (!pause?.intro) {
    return null
  }
  return (
    <IntroPlaying
      since={pause.since}
      teams={teams}
      serverClockOffset={serverClockOffset}
      onSkip={onSkip}
    />
  )
}

function IntroPlaying({
  since,
  teams,
  serverClockOffset,
  onSkip,
}: {
  since: number
  teams: TeamView[]
  serverClockOffset: number
  onSkip?: () => void
}) {
  const [serverNow, setServerNow] = useState(() => Date.now() + serverClockOffset)
  useEffect(() => {
    const ticking = setInterval(() => setServerNow(Date.now() + serverClockOffset), FRAME_MILLIS)
    return () => clearInterval(ticking)
  }, [serverClockOffset])

  const arrivals = useMemo(() => arrivalsIn(teams), [teams])
  // Until the server ends the pause, the last frame stays.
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
    >
      <RedCarpetScene
        moment={moment}
        elapsed={elapsed}
        arrivals={arrivals}
        flashesLightTheScreen={!prefersReducedMotion()}
      />
      <p role="status" className="sr-only">
        {caption}
      </p>
      {onSkip && (
        <Button variant="secondary" className="absolute right-4 bottom-4" onClick={onSkip}>
          Intro überspringen
        </Button>
      )}
    </section>
  )
}

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}
