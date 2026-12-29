import type { ReactNode } from 'react'
import { announcedIn } from '@/components/AnnouncementCard'
import { InvitationQrCode } from '@/components/InvitationQrCode'
import { NextUp } from '@/components/NextUp'
import { Logo } from '@/components/Logo'
import { PauseNotice } from '@/components/PauseNotice'
import { RemainingTime } from '@/components/RemainingTime'
import { RoundSpectatorView } from '@/components/RoundSpectatorView'
import { BroadcastBar, SpectatorStage } from '@/components/stage/SpectatorStage'
import { BreakScene } from '@/components/stage/BreakScene'
import { StudioLobby } from '@/components/stage/StudioLobby'
import { StudioVote } from '@/components/vote/StudioVote'
import { StudioWall } from '@/components/stage/StudioWall'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import { useFullGameArea } from '@/lib/fullGameArea'
import { whoIsAtTurn } from '@/lib/atTurn'
import { invitationLink } from '@/lib/invitation'
import { switchCrtFilter, useCrtFilter } from '@/looks/crtFilter'
import { useLook } from '@/looks/lookContext'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { breakIn } from '@/looks/studioBreak/breakTimeline'
import { isPassingMoment, paceText } from '@/lib/showPace'
import { cn } from '@/lib/utils'
import { useArrivalSound, useGuestsArrive } from '@/sound/useArrivalSound'
import { useHostVoice } from '@/sound/useHostVoice'
import { useSpectatorSound } from '@/sound/useSpectatorSound'
import { PlaySoundContext } from '@/sound/playSound'

// The views of the round types size themselves by this area, see docs/rundentypen.md.
const ROUND_VIEW_AREA =
  'round-view-area relative flex min-h-[30svh] flex-1 items-center justify-center [container:round-view/size] md:min-h-[50svh] lg:min-h-0'

type SpectatorPageProps = {
  room: RoomView
  serverClockOffset: number
}

export function SpectatorPage({
  room,
  serverClockOffset,
  standings = false,
  directorBar,
}: SpectatorPageProps & {
  /** Shows the points of both teams instead of the announcement, right after a game. */
  standings?: boolean
  /** The buttons of a room admin who runs the evening from this screen. */
  directorBar?: (compact: boolean) => ReactNode
}) {
  const pause = breakIn(room.match)
  // In the break the guests sit in the talk show corner, with its music.
  const sound = useSpectatorSound(
    pause ? 'ROUND_BREAK' : room.phase,
    useGuestsArrive(room, serverClockOffset),
  )
  useHostVoice(room, standings, serverClockOffset, sound.speak, sound.hostIsSpeaking)
  useArrivalSound(room, serverClockOffset, sound.playRecording)
  const full = useFullGameArea() && room.phase === 'ROUND'
  const muteSwitch = sound.available && (
    <MuteSwitch muted={sound.muted} onToggle={sound.toggleMuted} onTheWall={full && !pause} />
  )
  const besideTheWall = full && !pause
  return (
    <Stage
      backdrop={
        <StudioBackdrop
          room={room}
          shot={standings ? 'game' : undefined}
          standings={standings}
          serverClockOffset={serverClockOffset}
        />
      }
    >
      <main
        aria-label="Zuschaueransicht"
        data-full={full || undefined}
        inert={pause !== undefined}
        className={cn(
          'spectator-view flex min-h-dvh flex-col gap-4 p-4 pb-24 lg:h-dvh lg:gap-6 lg:px-10 lg:pt-6 lg:pb-32',
          // A small screen scrolls above the buttons of the room admin, which cover nothing of it.
          directorBar &&
            !besideTheWall &&
            'max-lg:h-[calc(100dvh-5rem)] max-lg:min-h-0 max-lg:overflow-y-auto max-lg:pb-4',
          pause && 'invisible',
        )}
      >
        {room.phase === 'LOBBY' ? (
          <SpectatorLobby room={room} />
        ) : room.phase === 'VOTE' ? (
          <StudioVote room={room} serverClockOffset={serverClockOffset} />
        ) : (
          <SpectatorStage room={room} standings={standings}>
            <PlaySoundContext value={sound.play}>
              <SpectatorMatch
                room={room}
                serverClockOffset={serverClockOffset}
                standings={standings}
                corner={
                  besideTheWall &&
                  (directorBar ? (
                    <div className="flex items-center gap-2">
                      {directorBar(true)}
                      {muteSwitch}
                    </div>
                  ) : (
                    muteSwitch
                  ))
                }
              />
            </PlaySoundContext>
          </SpectatorStage>
        )}
      </main>
      {pause && (
        <BreakScene
          room={room}
          pause={pause}
          serverClockOffset={serverClockOffset}
          top={<BroadcastBar code={room.code} />}
        />
      )}
      {directorBar && !besideTheWall && (
        <section aria-label="Raum steuern" className="director-bar">
          {directorBar(false)}
        </section>
      )}
      {sound.asksToUnlock && <SoundUnlockBand aboveTheBar={directorBar !== undefined} />}
      {!besideTheWall && (
        <>
          <CrtFilterSwitch besideUnlockBand={sound.asksToUnlock} />
          {muteSwitch}
        </>
      )}
    </Stage>
  )
}

export function SpectatorWaitingPage({ code }: { code: string }) {
  return (
    <Stage sweeping>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4 text-center">
        <Logo className="text-5xl lg:text-8xl" />
        <p role="status" className="stage-caption text-muted-foreground lg:text-4xl">
          Verbinde mit Raum {code} …
        </p>
      </main>
    </Stage>
  )
}

// On a phone the band takes the width left of the speaker switch and small text, so it stays at
// two lines even in a wide system font and fits the space the page keeps free below the round.
function SoundUnlockBand({ aboveTheBar }: { aboveTheBar: boolean }) {
  return (
    <p
      className={cn(
        'pointer-events-none fixed right-20 bottom-4 left-4 z-40 mx-auto w-fit rounded-2xl border-2 border-gold bg-ink px-4 py-2 text-center text-sm font-semibold shadow-glow lg:inset-x-0 lg:bottom-8 lg:max-w-[calc(100%-16rem)] lg:rounded-full lg:px-10 lg:py-4 lg:text-3xl',
        aboveTheBar && 'bottom-24 lg:bottom-32',
      )}
    >
      <span aria-hidden="true">🔊 </span>Ton an – einmal klicken oder tippen
    </p>
  )
}

function MuteSwitch({
  muted,
  onToggle,
  onTheWall,
}: {
  muted: boolean
  onToggle: () => void
  /** In the corner of the wall, which fills the screen, instead of the corner of the page. */
  onTheWall: boolean
}) {
  return (
    <Button
      variant="secondary"
      aria-label={muted ? 'Ton einschalten' : 'Ton stumm schalten'}
      onClick={onToggle}
      className={
        onTheWall
          ? 'full-screen-button size-11 px-0 text-xl'
          : 'fixed right-4 bottom-4 z-40 size-12 text-xl lg:right-8 lg:bottom-8 lg:size-20 lg:text-4xl'
      }
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </Button>
  )
}

// The television has no settings, so the filter has its switch in the corner across from the speaker.
// On a small screen it waits until the band about the sound has left that corner.
function CrtFilterSwitch({ besideUnlockBand }: { besideUnlockBand: boolean }) {
  const on = useCrtFilter()
  if (useLook() !== 'pixel') return null
  return (
    <Button
      variant="secondary"
      aria-label={on ? 'CRT-Filter ausschalten' : 'CRT-Filter einschalten'}
      onClick={() => switchCrtFilter(!on)}
      className={cn(
        'fixed bottom-4 left-4 z-40 size-12 px-0 font-display text-base lg:bottom-8 lg:left-8 lg:size-20 lg:text-3xl',
        !on && 'line-through',
        besideUnlockBand && 'max-lg:hidden',
      )}
    >
      <span aria-hidden="true">CRT</span>
    </Button>
  )
}

function SpectatorLobby({ room }: { room: RoomView }) {
  return (
    <StudioLobby
      room={room}
      invitation={
        <section aria-label="Einladung" className="invitation-sign">
          <StepsAndCodeOnPlates code={room.code} />
          <p className="invitation-address">{invitationLink(room.code)}</p>
        </section>
      }
    />
  )
}

const JOIN_STEPS = ['Handy zücken', 'QR-Code scannen', 'Team wählen']

// Screen readers hear the code as one word; the plates show it character by character. Every
// plate and number is a little taller than its glyph box, or contrast audits cannot measure it.
function StepsAndCodeOnPlates({ code }: { code: string }) {
  return (
    <>
      <ol aria-label="So geht’s" className="join-steps">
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
      <InvitationQrCode code={code} />
      <p className="code-plates">
        <span className="sr-only">{code}</span>
        {[...code].map((character, place) => (
          <span
            key={place}
            data-testid="code-plate"
            aria-hidden="true"
            className="code-plate grid h-[1.6em] w-[1.25em] place-items-center leading-none"
          >
            {character}
          </span>
        ))}
      </p>
    </>
  )
}

function SpectatorMatch({
  room,
  serverClockOffset,
  standings,
  corner,
}: SpectatorPageProps & { standings: boolean; corner: ReactNode }) {
  const match = room.match!
  return (
    <>
      {match.pause && !breakIn(match) && !isPassingMoment(match.pause) && (
        <div className="lg:text-4xl">
          <PauseNotice pause={match.pause} teams={room.teams} />
        </div>
      )}
      {room.phase === 'ROUND' && (
        <SpectatorRound room={room} serverClockOffset={serverClockOffset} corner={corner} />
      )}
      {room.phase === 'ROUND_BREAK' && !standings && <SpectatorRoundBreak room={room} />}
    </>
  )
}

function SpectatorRound({
  room,
  serverClockOffset,
  corner,
}: SpectatorPageProps & { corner: ReactNode }) {
  const match = room.match!
  const round = match.round!
  const atTurn = match.pause ? paceText(match) : whoIsAtTurn(room)
  const timeRuns = round.timeLimitStart !== null && round.deadline !== null
  return (
    <>
      <StudioWall round={round} roundTypes={room.roundTypes} corner={corner}>
        <section aria-label="Runde" data-testid="round-view" className={ROUND_VIEW_AREA}>
          <RoundSpectatorView round={round} serverClockOffset={serverClockOffset} />
        </section>
      </StudioWall>
      {/* The footer keeps its place while it has nothing to say, so the round view does not jump. */}
      <div
        data-testid="round-footer"
        className={cn(
          'light-strip-row panel-quiet grid items-center gap-2 rounded-full px-6 py-2 lg:min-h-[4.5rem] lg:grid-cols-[minmax(0,auto)_minmax(10rem,1fr)] lg:gap-10 lg:px-8 lg:py-4 lg:text-[clamp(1.25rem,1.5625vw,1.875rem)] lg:leading-tight',
          !atTurn && !timeRuns && 'invisible',
        )}
      >
        <p className="wrap-anywhere">{atTurn}</p>
        {round.timeLimitStart !== null && round.deadline !== null && !match.pause?.standings && (
          <RemainingTime
            timeLimitStart={round.timeLimitStart}
            deadline={round.deadline}
            serverClockOffset={serverClockOffset}
            pausedAt={match.pause?.since}
            strip
          />
        )}
      </div>
    </>
  )
}

function SpectatorRoundBreak({ room }: { room: RoomView }) {
  const match = room.match!
  // The stage shows the card of a known game, except while the players are greeted.
  if (announcedIn(match)) return null
  return (
    <>
      <section
        aria-label="Als Nächstes"
        className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center"
      >
        <NextUp room={room} large />
      </section>
      {match.accepted.length > 0 && (
        <p className="text-center wrap-anywhere lg:truncate lg:text-4xl">
          Angenommen: {match.accepted.join(', ')}
        </p>
      )}
    </>
  )
}
