import type { ReactNode } from 'react'
import { Badge } from '@/components/Badge'
import { Logo } from '@/components/Logo'
import { PlayerActions, type PlayerControls } from '@/components/PlayerActions'
import { Playlist, type PlaylistControls } from '@/components/Playlist'
import { Problem } from '@/components/Problem'
import { Stage } from '@/components/Stage'
import { StageLights } from '@/components/StageLights'
import { Button } from '@/components/ui/button'
import { usePlayerEntered } from '@/connection/entrances'
import type { PlayerView, RoomView, Team, TeamView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { viewerIn } from '@/lib/viewer'

type LobbyPageProps = PlayerControls &
  PlaylistControls & {
    room: RoomView
    onChangeTeam: (team: Team) => void
    onLeave: () => void
    onStartMatch: () => void
    problem?: string
  }

export function LobbyPage({
  room,
  onChangeTeam,
  onLeave,
  onRemovePlayer,
  onMovePlayer,
  onStartMatch,
  problem,
  ...playlistControls
}: LobbyPageProps) {
  const viewerIsAdmin = viewerIn(room).admin

  return (
    <Stage>
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6">
        <Logo className="self-center text-3xl" />
        <StageLights>
          <dl className="flex flex-col gap-1 p-5 text-center text-card-foreground">
            <dt className="text-sm text-muted-foreground">Raum-Code</dt>
            <dd className="font-display text-6xl tracking-widest text-gold">{room.code}</dd>
            <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
            <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
          </dl>
        </StageLights>
        <div className="grid grid-cols-2 gap-3">
          {room.teams.map((team) => (
            <TeamPanel
              key={team.id}
              team={team}
              otherTeam={room.teams.find((other) => other.id !== team.id)!}
              onChangeHere={() => onChangeTeam(team.id)}
              adminControls={viewerIsAdmin ? { onRemovePlayer, onMovePlayer } : undefined}
            />
          ))}
        </div>
        <Playlist room={room} controls={viewerIsAdmin ? playlistControls : undefined} />
        {viewerIsAdmin && <Button onClick={onStartMatch}>Abend starten</Button>}
        {problem && <Problem>{problem}</Problem>}
        <Button variant="secondary" className="mt-auto" onClick={onLeave}>
          Raum verlassen
        </Button>
      </main>
    </Stage>
  )
}

type TeamPanelProps = {
  team: TeamView
  otherTeam: TeamView
  onChangeHere: () => void
  adminControls?: PlayerControls
}

function TeamPanel({ team, otherTeam, onChangeHere, adminControls }: TeamPanelProps) {
  const colours = TEAM_COLOURS[team.id]
  const isOwnTeam = team.players.some((player) => player.self)

  return (
    <section
      aria-label={`Team ${team.name}`}
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-lg border border-t-4 bg-card p-4 text-card-foreground',
        colours.panel,
      )}
    >
      <h2 className={cn('title-band font-display text-2xl tracking-wide uppercase', colours.name)}>
        {team.name}
      </h2>
      {team.players.length === 0 && (
        <p className="text-sm text-muted-foreground">Noch keine Spieler</p>
      )}
      <ul className="flex flex-col gap-3">
        {team.players.map((player) => (
          <Seat key={player.nickname} player={player}>
            {adminControls && !player.self && (
              <PlayerActions
                player={player}
                otherTeam={otherTeam}
                controls={adminControls}
                movable
              />
            )}
          </Seat>
        ))}
      </ul>
      {!isOwnTeam && (
        <Button
          variant="outline"
          className="mt-auto h-auto min-h-10 px-2 py-2 whitespace-normal"
          onClick={onChangeHere}
        >
          Zu {team.name} wechseln
        </Button>
      )}
    </section>
  )
}

function Seat({ player, children }: { player: PlayerView; children?: ReactNode }) {
  const entered = usePlayerEntered(player.nickname)
  return (
    <li className={cn('flex flex-col items-start gap-1', entered && 'motion-safe:animate-pop')}>
      <span data-testid="nickname" className="max-w-full font-medium wrap-anywhere">
        {player.nickname}
      </span>
      {player.self && <Badge>Du</Badge>}
      {player.admin && <Badge>Raum-Admin</Badge>}
      {!player.connected && <Badge>Abwesend</Badge>}
      {children}
    </li>
  )
}
