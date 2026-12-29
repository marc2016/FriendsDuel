import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { waitingForTheRoomAdmin } from '@/components/PauseNotice'
import type { PauseView, RoomView, ShowAdvance, TeamView, Waved } from '@/generated/messages'
import { GreetingScene } from '@/looks/host/GreetingScene'
import { greetingAt, greetingHasBegun, hostWalkTo, isWaving } from '@/looks/host/greetingTimeline'
import { useLook } from '@/looks/lookContext'
import { Stage3dBackdrop } from '@/looks/stage3d/Stage3dBackdrop'
import { useStage3dScene } from '@/looks/stage3d/stage3dContext'
import { WayToTheDesks } from '@/looks/studioBreak/WayToTheDesks'
import { prefersStillness } from '@/looks/studioRoom/stillness'
import { arrivalsIn, introDurationMillis, introMomentAt } from './introTimeline'
import { RedCarpetScene } from './RedCarpetScene'
import { RedCarpetTitles } from './RedCarpetTitles'
import { SOFT_INTRO_BACKGROUND, SoftRedCarpetScene } from './SoftRedCarpetScene'

const FRAME_MILLIS = 40

type RedCarpetIntroProps = {
  room: RoomView
  serverClockOffset: number
  onSkip?: () => void
  // The player whose device this is; a TV has none.
  viewerNickname?: string
  onWave?: () => void
  wave?: Waved
}

// Lies above every page of the room while the evening waits for its guests: the server holds the
// first round in an intro pause, and every screen plays the red carpet from the pause's start on
// and the greeting of the show host after it. Then everyone walks from the sofas to the desks.
export function RedCarpetIntro({ room, ...rest }: RedCarpetIntroProps) {
  const pause = room.match?.pause
  // Whoever skips the red carpet has seen nobody on the sofas and goes straight to the first game.
  const [lastGreeted, setLastGreeted] = useState<string>()
  const arrive = useCallback(() => setLastGreeted(undefined), [])

  if (pause?.intro) {
    return (
      <IntroPlaying
        pause={pause}
        room={room}
        teams={room.teams}
        advance={room.advance}
        onGreet={setLastGreeted}
        {...rest}
      />
    )
  }
  if (lastGreeted !== undefined && !pause && room.phase === 'ROUND_BREAK' && !prefersStillness()) {
    return (
      <WayToTheDesks
        room={room}
        lastGuest={lastGreeted}
        serverClockOffset={rest.serverClockOffset}
        onArrival={arrive}
      />
    )
  }
  return null
}

type IntroProps = RedCarpetIntroProps & {
  teams: TeamView[]
  // With the room admin moving the show on, the last guest waits on the stage for "Weiter".
  advance?: ShowAdvance
  onGreet: (nickname: string) => void
}

function IntroPlaying({ pause, ...rest }: IntroProps & { pause: PauseView }) {
  const { serverClockOffset } = rest
  const [serverNow, setServerNow] = useState(() => Date.now() + serverClockOffset)
  useEffect(() => {
    const ticking = setInterval(() => setServerNow(Date.now() + serverClockOffset), FRAME_MILLIS)
    return () => clearInterval(ticking)
  }, [serverClockOffset])

  return greetingHasBegun(pause, serverNow) ? (
    <GreetingPart pause={pause} serverNow={serverNow} {...rest} />
  ) : (
    <RedCarpetPart
      since={pause.since}
      serverNow={serverNow}
      {...rest}
    />
  )
}

type PartProps = IntroProps & { serverNow: number }

function GreetingPart({
  pause,
  serverNow,
  room,
  serverClockOffset,
  teams,
  advance,
  onGreet,
  onSkip,
  viewerNickname,
  onWave,
  wave,
}: PartProps & { pause: PauseView }) {
  const current = greetingAt(pause, serverNow)
  const waitsForTheRoomAdmin = !current && advance === 'MANUAL'
  // Until the server ends the pause, the last guest stays on the stage, without controls.
  const greeting = current ?? pause.greetings.at(-1)
  const greeted = greeting?.nickname
  useEffect(() => {
    if (greeted !== undefined) onGreet(greeted)
  }, [greeted, onGreet])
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
        for3d={{ room, serverClockOffset, host: hostWalkTo(greeting, pause) }}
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

function RedCarpetPart({
  since,
  serverNow,
  serverClockOffset,
  room,
  teams,
  onSkip,
}: PartProps & { since: number }) {
  const in3d = useStage3dScene('arrival')
  const soft = useLook() === 'animated'
  const Scene = soft ? SoftRedCarpetScene : RedCarpetScene
  const arrivals = useMemo(() => arrivalsIn(teams), [teams])
  const props3d = useMemo(() => ({ since, arrivals }), [since, arrivals])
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
      {in3d ? (
        <>
          <Stage3dBackdrop
            scene="arrival"
            room={room}
            serverClockOffset={serverClockOffset}
            props={props3d}
          />
          <RedCarpetTitles moment={moment} arrivals={arrivals} />
        </>
      ) : (
        <Scene
          moment={moment}
          elapsed={elapsed}
          arrivals={arrivals}
          flashesLightTheScreen={!prefersStillness()}
        />
      )}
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
