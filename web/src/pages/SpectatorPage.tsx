import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { Logo } from '@/components/Logo'
import { PauseNotice } from '@/components/PauseNotice'
import { RemainingTime } from '@/components/RemainingTime'
import { RoundSpectatorView } from '@/components/RoundSpectatorView'
import { RoundStartBand } from '@/components/RoundStartBand'
import { SpectatorStage } from '@/components/stage/SpectatorStage'
import { Stage } from '@/components/Stage'
import { LitPanel } from '@/components/LitPanel'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { whoIsAtTurn } from '@/lib/atTurn'
import { invitationLink } from '@/lib/invitation'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { showsABroadcast } from '@/looks/looks'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { useSpectatorSound } from '@/sound/useSpectatorSound'

// The views of the round types size themselves by this area, see docs/rundentypen.md.
const ROUND_VIEW_AREA =
  'relative flex min-h-[30svh] flex-1 items-center justify-center [container:round-view/size] md:min-h-[50svh] lg:min-h-0'

type SpectatorPageProps = {
  room: RoomView
  serverClockOffset: number
}

export function SpectatorPage({ room, serverClockOffset }: SpectatorPageProps) {
  const sound = useSpectatorSound()
  return (
    <Stage sweeping>
      <main
        aria-label="Zuschaueransicht"
        className="flex min-h-dvh flex-col gap-4 p-4 pb-24 lg:h-dvh lg:gap-6 lg:px-10 lg:pt-6 lg:pb-32"
      >
        <SpectatorStage room={room}>
          {room.phase === 'LOBBY' ? (
            <SpectatorLobby room={room} />
          ) : (
            <SpectatorMatch room={room} serverClockOffset={serverClockOffset} />
          )}
        </SpectatorStage>
      </main>
      {sound.asksToUnlock && <SoundUnlockBand />}
      {sound.available && <MuteSwitch muted={sound.muted} onToggle={sound.toggleMuted} />}
    </Stage>
  )
}

export function SpectatorWaitingPage({ code }: { code: string }) {
  return (
    <Stage sweeping>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center">
        <Logo className="text-5xl lg:text-8xl" />
        <p role="status" className="text-muted-foreground lg:text-4xl">
          Verbinde mit Raum {code} …
        </p>
      </main>
    </Stage>
  )
}

// On a phone the band takes the width left of the speaker switch and small text, so it stays at
// two lines even in a wide system font and fits the space the page keeps free below the round.
function SoundUnlockBand() {
  return (
    <p className="pointer-events-none fixed right-20 bottom-4 left-4 z-40 mx-auto w-fit rounded-2xl border-2 border-gold bg-ink px-4 py-2 text-center text-sm font-semibold shadow-glow lg:inset-x-0 lg:bottom-8 lg:max-w-[calc(100%-16rem)] lg:rounded-full lg:px-10 lg:py-4 lg:text-3xl">
      <span aria-hidden="true">🔊 </span>Ton an – einmal klicken oder tippen
    </p>
  )
}

function MuteSwitch({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <Button
      variant="outline"
      aria-label={muted ? 'Ton einschalten' : 'Ton stumm schalten'}
      onClick={onToggle}
      className="fixed right-4 bottom-4 z-40 size-12 rounded-full bg-ink text-xl lg:right-8 lg:bottom-8 lg:size-20 lg:text-4xl"
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </Button>
  )
}

function SpectatorLobby({ room }: { room: RoomView }) {
  const look = useLook()
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 lg:min-h-0 lg:gap-10">
      <Logo className="text-5xl lg:text-8xl" />
      <LitPanel className="w-full">
        <section
          aria-label="Einladung"
          className="flex flex-col items-center gap-2 p-5 text-center lg:gap-4 lg:p-8"
        >
          {showsABroadcast(look) ? (
            <StepsAndCodeOnPlates code={room.code} />
          ) : (
            <>
              <p className="text-sm text-muted-foreground lg:text-3xl">Raum-Code</p>
              <p className="show-number text-6xl leading-none tracking-widest lg:text-[9rem]">
                {room.code}
              </p>
              <p className="mt-2 text-sm text-muted-foreground lg:mt-4 lg:text-3xl">
                Zum Mitspielen öffnen
              </p>
            </>
          )}
          <p className="font-semibold break-all lg:text-4xl">{invitationLink(room.code)}</p>
        </section>
      </LitPanel>
    </div>
  )
}

const JOIN_STEPS = ['Handy zücken', 'Seite öffnen', 'Code eingeben']

// Screen readers hear the code as one word; the plates show it character by character. Every
// plate and number is a little taller than its glyph box, or contrast audits cannot measure it.
function StepsAndCodeOnPlates({ code }: { code: string }) {
  return (
    <>
      <ol
        aria-label="So geht’s"
        className="join-steps flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm lg:gap-x-10 lg:text-2xl"
      >
        {JOIN_STEPS.map((step, place) => (
          <li key={step} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="join-step-number grid size-[1.65em] place-items-center rounded-full text-[0.85em]"
            >
              {place + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="flex gap-2 lg:gap-3.5">
        <span className="sr-only">{code}</span>
        {[...code].map((character, place) => (
          <span
            key={place}
            data-testid="code-plate"
            aria-hidden="true"
            className="code-plate grid h-[1.6em] w-[1.25em] place-items-center text-4xl leading-none lg:text-8xl"
          >
            {character}
          </span>
        ))}
      </p>
    </>
  )
}

function SpectatorMatch({ room, serverClockOffset }: SpectatorPageProps) {
  const match = room.match!
  return (
    <>
      {match.pause && (
        <div className="lg:text-4xl">
          <PauseNotice pause={match.pause} teams={room.teams} />
        </div>
      )}
      {room.phase === 'ROUND' && (
        <SpectatorRound room={room} serverClockOffset={serverClockOffset} />
      )}
      {room.phase === 'ROUND_BREAK' && <SpectatorRoundBreak room={room} />}
      {room.phase === 'RESULT' && <SpectatorResult room={room} />}
    </>
  )
}

function SpectatorRound({ room, serverClockOffset }: SpectatorPageProps) {
  const match = room.match!
  const { round } = match
  const atTurn = match.pause ? null : whoIsAtTurn(room)
  const timeRuns = round.timeLimitStart !== null && round.deadline !== null
  const look = useLook()
  return (
    <>
      {/* The band announcing the round lies over this head alone, which is tall enough for it. */}
      <div
        data-testid="round-head"
        className="relative flex min-h-11 items-center justify-center lg:h-20"
      >
        {!showsABroadcast(look) && (
          <p className="flex flex-wrap items-baseline justify-center gap-x-8 lg:text-4xl">
            <span className="font-display text-3xl tracking-wide text-gold uppercase lg:text-5xl">
              Runde {round.number} von {round.count}
            </span>
            <HowOftenItCounts multiplier={round.multiplier} />
          </p>
        )}
        <RoundStartBand large />
      </div>
      <section aria-label="Runde" data-testid="round-view" className={ROUND_VIEW_AREA}>
        <RoundSpectatorView round={round} />
      </section>
      {/* The footer keeps its place while it has nothing to say, so the round view does not jump. */}
      <div
        data-testid="round-footer"
        className={cn(
          'panel-quiet grid items-center gap-2 rounded-full px-6 py-2 lg:min-h-[4.5rem] lg:grid-cols-[minmax(0,auto)_minmax(10rem,1fr)] lg:gap-10 lg:px-8 lg:py-4 lg:text-[clamp(1.25rem,1.5625vw,1.875rem)] lg:leading-tight',
          !atTurn && !timeRuns && 'invisible',
        )}
      >
        <p className="wrap-anywhere">{atTurn}</p>
        {round.timeLimitStart !== null && round.deadline !== null && (
          <RemainingTime
            timeLimitStart={round.timeLimitStart}
            deadline={round.deadline}
            serverClockOffset={serverClockOffset}
            pausedAt={match.pause?.since}
          />
        )}
      </div>
    </>
  )
}

function SpectatorRoundBreak({ room }: { room: RoomView }) {
  const match = room.match!
  const upcoming = match.upcoming!
  return (
    <>
      <section
        aria-label="Als Nächstes"
        className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center"
      >
        <h2 className="text-muted-foreground lg:text-4xl">
          Als Nächstes: Runde {upcoming.number} von {upcoming.count}
        </h2>
        <p className="font-display text-4xl tracking-wide wrap-anywhere text-gold uppercase lg:text-8xl">
          {nameOfRoundType(room.roundTypes, upcoming.roundType)}
        </p>
        <p className="text-muted-foreground lg:text-4xl">
          {ROUND_TYPE_BLOCKS[upcoming.roundType]?.summary(upcoming.settings)}
        </p>
        <p className="lg:text-4xl">
          <HowOftenItCounts multiplier={upcoming.multiplier} />
        </p>
      </section>
      {match.ready.length > 0 && (
        <p className="text-center wrap-anywhere lg:truncate lg:text-4xl">
          Bereit: {match.ready.join(', ')}
        </p>
      )}
    </>
  )
}

// The result shows the evening, not what the last round left behind.
function SpectatorResult({ room }: { room: RoomView }) {
  const match = room.match!
  const winner = match.scores.find((score) => score.team === match.winner)
  return (
    <section
      aria-label="Ergebnis"
      className="flex flex-1 flex-col items-center justify-center gap-6 text-center lg:min-h-0 lg:gap-10"
    >
      <h1 className="font-display text-5xl tracking-wide text-gold uppercase lg:text-9xl">
        {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
      </h1>
      <p className="text-xl lg:text-5xl">
        Endstand: {match.scores.map((score) => `${score.name} ${score.points}`).join(' · ')}
      </p>
    </section>
  )
}
