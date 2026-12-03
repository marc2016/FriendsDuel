import { AvatarFigure } from '@/avatar/AvatarFigure'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { Logo } from '@/components/Logo'
import { PauseNotice } from '@/components/PauseNotice'
import { RemainingTime } from '@/components/RemainingTime'
import { RoundSkippedNotice } from '@/components/RoundSkippedNotice'
import { RoundSpectatorView } from '@/components/RoundSpectatorView'
import { RoundStartBand } from '@/components/RoundStartBand'
import { Scoreboard } from '@/components/Scoreboard'
import { Stage } from '@/components/Stage'
import { StageLights } from '@/components/StageLights'
import { Button } from '@/components/ui/button'
import { usePlayerEntered } from '@/connection/entrances'
import type { PlayerView, RoomView, Team, TeamView } from '@/generated/messages'
import { whoIsAtTurn } from '@/lib/atTurn'
import { invitationLink } from '@/lib/invitation'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { useSpectatorSound } from '@/sound/useSpectatorSound'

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
        className="flex min-h-dvh flex-col gap-4 p-4 pb-20 lg:h-dvh lg:gap-8 lg:p-10 lg:pb-32"
      >
        {room.phase === 'LOBBY' ? (
          <SpectatorLobby room={room} />
        ) : (
          <SpectatorMatch room={room} serverClockOffset={serverClockOffset} />
        )}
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

function SoundUnlockBand() {
  return (
    <p className="pointer-events-none fixed inset-x-0 bottom-4 z-40 mx-auto w-fit max-w-[calc(100%-9rem)] rounded-full border-2 border-gold bg-ink px-5 py-2 text-center font-semibold shadow-glow lg:bottom-8 lg:max-w-[calc(100%-16rem)] lg:px-10 lg:py-4 lg:text-3xl">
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
  return (
    <div className="grid flex-1 gap-6 lg:min-h-0 lg:grid-cols-[3fr_2fr] lg:gap-10">
      <div className="flex min-w-0 flex-col items-center justify-center gap-6 lg:gap-10">
        <Logo className="text-5xl lg:text-8xl" />
        <StageLights className="w-full">
          <section
            aria-label="Einladung"
            className="flex flex-col items-center gap-2 p-5 text-center lg:gap-4 lg:p-10"
          >
            <p className="text-sm text-muted-foreground lg:text-3xl">Raum-Code</p>
            <p className="font-display text-6xl leading-none tracking-widest text-gold lg:text-[10rem]">
              {room.code}
            </p>
            <p className="mt-2 text-sm text-muted-foreground lg:mt-4 lg:text-3xl">
              Zum Mitspielen öffnen
            </p>
            <p className="font-semibold break-all lg:text-4xl">{invitationLink(room.code)}</p>
          </section>
        </StageLights>
      </div>
      <div className="grid gap-4 lg:min-h-0 lg:grid-rows-2 lg:gap-8">
        {room.teams.map((team) => (
          <TeamLineUp key={team.id} team={team} />
        ))}
      </div>
    </div>
  )
}

function SpectatorMatch({ room, serverClockOffset }: SpectatorPageProps) {
  const match = room.match!
  return (
    <>
      <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto] lg:gap-10">
        <StageLights className="p-3 lg:p-6">
          <Scoreboard scores={match.scores} winner={match.winner} large />
        </StageLights>
        <section aria-label="Raum-Code" className="flex flex-col items-center gap-1">
          <p className="text-sm text-muted-foreground lg:text-2xl">Raum-Code</p>
          <p className="font-display text-3xl tracking-widest text-gold lg:text-6xl">{room.code}</p>
        </section>
      </div>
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
  return (
    <>
      <p className="flex flex-wrap items-baseline justify-center gap-x-8 lg:text-4xl">
        <span className="font-display text-3xl tracking-wide text-gold uppercase lg:text-6xl">
          Runde {round.number} von {round.count}
        </span>
        <HowOftenItCounts multiplier={round.multiplier} />
      </p>
      <section
        aria-label="Runde"
        className="relative flex min-h-0 flex-1 items-center justify-center"
      >
        <RoundStartBand large />
        <RoundSpectatorView round={round} />
      </section>
      <div className="grid items-center gap-2 rounded-lg border bg-card px-4 py-2 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-6 lg:text-4xl">
        {!match.pause && <p className="wrap-anywhere lg:truncate">{whoIsAtTurn(room)}</p>}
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

function SpectatorResult({ room }: { room: RoomView }) {
  const match = room.match!
  const winner = match.scores.find((score) => score.team === match.winner)
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center lg:min-h-0 lg:gap-10">
      <h1 className="font-display text-5xl tracking-wide text-gold uppercase lg:text-9xl">
        {winner ? `${winner.name} gewinnt` : 'Unentschieden'}
      </h1>
      <section aria-label="Letzte Runde" className="lg:text-4xl">
        {match.roundSkipped ? <RoundSkippedNotice /> : <RoundSpectatorView round={match.round} />}
      </section>
    </div>
  )
}

function TeamLineUp({ team }: { team: TeamView }) {
  const colours = TEAM_COLOURS[team.id]
  return (
    <section
      aria-label={`Team ${team.name}`}
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-lg border border-t-4 bg-card p-4 lg:min-h-0 lg:gap-4 lg:border-t-8 lg:p-6',
        colours.panel,
      )}
    >
      <h2 className={cn('font-display text-2xl tracking-wide uppercase lg:text-5xl', colours.name)}>
        {team.name}
      </h2>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
        {team.players.map((player) => (
          <LineUpSeat key={player.nickname} player={player} team={team.id} />
        ))}
      </ul>
    </section>
  )
}

function LineUpSeat({ player, team }: { player: PlayerView; team: Team }) {
  const entered = usePlayerEntered(player.nickname)
  return (
    <li className="flex min-w-0 items-center gap-2 lg:gap-4">
      <div className="w-10 shrink-0 lg:w-20">
        <AvatarFigure
          avatar={player.avatar}
          team={team}
          name={player.nickname}
          motion={entered ? 'jump' : 'idle'}
        />
      </div>
      <span data-testid="nickname" className="truncate text-lg font-medium lg:text-3xl">
        {player.nickname}
      </span>
    </li>
  )
}
